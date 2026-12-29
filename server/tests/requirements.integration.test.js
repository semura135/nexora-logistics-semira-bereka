import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import pg from "pg";
import loginLimiter from "../middleware/loginLimiter.js";

dotenv.config({ path: "../.env" });

const { Pool } = pg;
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const testRun = `v11${Date.now().toString(36)}`;
const testPassword = `Nexora-${testRun}-Test!`;
const testEmail = `${testRun}@example.test`;
const driverEmail = `${testRun}-driver@example.test`;
const here = path.dirname(fileURLToPath(import.meta.url));

let pool;
let server;
let baseUrl;
let adminToken;
let staffToken;
let driverToken;
const created = { users: [], drivers: [], vehicles: [], shipments: [] };

async function reservePort() {
  const listener = net.createServer();
  listener.listen(0, "127.0.0.1");
  await once(listener, "listening");
  const { port } = listener.address();
  await new Promise((resolve, reject) =>
    listener.close((error) => (error ? reject(error) : resolve())),
  );
  return port;
}

async function request(pathname, { method = "GET", body, token } = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  let data = {};
  try {
    data = await response.json();
  } catch {
    // Error responses without JSON are represented by their HTTP status.
  }
  return { status: response.status, data };
}

async function expectStatus(pathname, expectedStatus, options) {
  const response = await request(pathname, options);
  assert.equal(
    response.status,
    expectedStatus,
    `${options?.method || "GET"} ${pathname}: ${JSON.stringify(response.data)}`,
  );
  return response.data;
}

async function createShipment(label, weight) {
  const result = await expectStatus("/api/shipments", 201, {
    method: "POST",
    token: staffToken,
    body: {
      sender_name: `Test sender ${testRun} ${label}`,
      sender_phone: "5550101000",
      receiver_name: `Test receiver ${label}`,
      receiver_phone: "5550102000",
      origin: "Test origin",
      destination: `Test destination ${label}`,
      description: `Temporary integration test ${testRun}`,
      weight_kg: weight,
    },
  });
  created.shipments.push(result.shipment.id);
  return result.shipment;
}

before(async () => {
  if (!testDatabaseUrl || !process.env.JWT_SECRET) {
    throw new Error("TEST_DATABASE_URL and JWT_SECRET must be configured in ../.env.");
  }

  const database = new URL(testDatabaseUrl);
  if (
    !["localhost", "127.0.0.1", "::1"].includes(database.hostname) ||
    database.pathname !== "/nexora_logistics_test"
  ) {
    throw new Error(
      "Integration tests are restricted to the local nexora_logistics_test database.",
    );
  }

  pool = new Pool({ connectionString: testDatabaseUrl });
  await pool.query("SELECT 1");

  const port = await reservePort();
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ["server.js"], {
    cwd: path.resolve(here, ".."),
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
      PORT: String(port),
      TRUST_PROXY_HOPS: "0",
      PUBLIC_TRACKING_RATE_LIMIT: "30",
    },
    stdio: "ignore",
  });

  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Test API exited early with code ${server.exitCode}.`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.status === 401) {
        ready = true;
        break;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  assert.equal(ready, true, "Test API did not become ready.");
});

after(async () => {
  if (server && server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }

  if (pool) {
    try {
      await pool.query("BEGIN");
      if (created.shipments.length) {
        await pool.query(
          "DELETE FROM shipment_status_history WHERE shipment_id = ANY($1::int[])",
          [created.shipments],
        );
        await pool.query(
          "DELETE FROM assignments WHERE shipment_id = ANY($1::int[])",
          [created.shipments],
        );
        await pool.query("DELETE FROM shipments WHERE id = ANY($1::int[])", [
          created.shipments,
        ]);
      }
      if (created.drivers.length) {
        await pool.query("DELETE FROM drivers WHERE id = ANY($1::int[])", [
          created.drivers,
        ]);
      }
      if (created.vehicles.length) {
        await pool.query("DELETE FROM vehicles WHERE id = ANY($1::int[])", [
          created.vehicles,
        ]);
      }
      if (created.users.length) {
        const rows = await pool.query(
          "SELECT email FROM users WHERE id = ANY($1::int[])",
          [created.users],
        );
        assert.ok(rows.rows.every((row) => row.email.startsWith(testRun)));
        await pool.query("DELETE FROM users WHERE id = ANY($1::int[])", [
          created.users,
        ]);
      }
      await pool.query("COMMIT");

      const remaining = await pool.query(
        `SELECT
           (SELECT count(*) FROM users WHERE id = ANY($1::int[])) +
           (SELECT count(*) FROM drivers WHERE id = ANY($2::int[])) +
           (SELECT count(*) FROM vehicles WHERE id = ANY($3::int[])) +
           (SELECT count(*) FROM shipments WHERE id = ANY($4::int[])) AS count`,
        [
          created.users,
          created.drivers,
          created.vehicles,
          created.shipments,
        ],
      );
      assert.equal(Number(remaining.rows[0].count), 0);
    } catch (error) {
      try {
        await pool.query("ROLLBACK");
      } catch {
        // Preserve the original cleanup error.
      }
      throw error;
    } finally {
      await pool.end();
    }
  }
});

test("Version 1.1 authentication, operations, tracking, and dashboard workflows", async (t) => {
  const login = await expectStatus("/api/auth/login", 200, {
    method: "POST",
    body: {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    },
  });
  adminToken = login.token;
  assert.equal(login.user.role, "admin");
  await expectStatus("/api/health", 200, { token: adminToken });

  await t.test("generic login errors, expiry, logout, and cooldown", async () => {
    await expectStatus("/api/health", 401);
    const invalid = await expectStatus("/api/auth/login", 401, {
      method: "POST",
      body: { email: `unknown-${testEmail}`, password: "wrong-password" },
    });
    assert.equal(invalid.message, "Invalid email or password.");

    const admin = await pool.query(
      "SELECT id, token_version FROM users WHERE lower(email) = lower($1)",
      [process.env.ADMIN_EMAIL],
    );
    const expiredToken = jwt.sign(
      {
        sub: String(admin.rows[0].id),
        token_version: admin.rows[0].token_version,
        exp: Math.floor(Date.now() / 1000) - 1,
      },
      process.env.JWT_SECRET,
      { algorithm: "HS256" },
    );
    await expectStatus("/api/dashboard", 401, { token: expiredToken });

    const failures = [];
    for (let attempt = 0; attempt < 5; attempt += 1) {
      failures.push(
        (
          await request("/api/auth/login", {
            method: "POST",
            body: { email: `limit-${testEmail}`, password: "wrong-password" },
          })
        ).status,
      );
    }
    assert.deepEqual(failures, [401, 401, 401, 401, 401]);
    await expectStatus("/api/auth/login", 429, {
      method: "POST",
      body: { email: `limit-${testEmail}`, password: "wrong-password" },
    });
  });

  test("login limiter unit normalizes email and blocks after five failures", () => {
    const email = `unit-${testRun}@example.test`;
    const ip = "203.0.113.79";

    function makeResponse() {
      const response = new EventEmitter();
      response.statusCode = 200;
      response.headers = {};
      response.set = (name, value) => {
        response.headers[name] = value;
        return response;
      };
      response.status = (statusCode) => {
        response.statusCode = statusCode;
        return response;
      };
      response.json = (body) => {
        response.body = body;
        return response;
      };
      return response;
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = makeResponse();
      let allowed = false;
      loginLimiter(
        {
          ip,
          body: { email: attempt % 2 ? email.toUpperCase() : ` ${email} ` },
        },
        response,
        () => {
          allowed = true;
        },
      );
      assert.equal(allowed, true);
      response.statusCode = 401;
      response.emit("finish");
    }

    const response = makeResponse();
    let allowed = false;
    loginLimiter({ ip, body: { email } }, response, () => {
      allowed = true;
    });
    assert.equal(allowed, false);
    assert.equal(response.statusCode, 429);
  });

  await t.test("user and driver account lifecycle and role permissions", async (userTest) => {
    await expectStatus("/api/drivers", 400, {
      method: "POST",
      token: adminToken,
      body: {
        full_name: `Weak Password Driver ${testRun}`,
        email: `${testRun}-weak-password@example.test`,
        password: "short",
        license_no: `WEAK-${testRun}`,
        phone: "5550103002",
      },
    });

    const user = await expectStatus("/api/users", 201, {
      method: "POST",
      token: adminToken,
      body: {
        full_name: `Integration Staff ${testRun}`,
        email: ` ${testRun.toUpperCase()}@Example.Test `,
        password: testPassword,
        role: "staff",
      },
    });
    created.users.push(user.user.id);
    assert.equal(user.user.email, testEmail);

    const staffLogin = await expectStatus("/api/auth/login", 200, {
      method: "POST",
      body: { email: testEmail, password: testPassword },
    });
    staffToken = staffLogin.token;
    await expectStatus("/api/users", 403, { token: staffToken });

    await expectStatus(`/api/users/${user.user.id}`, 200, {
      method: "PUT",
      token: adminToken,
      body: { full_name: `Edited Staff ${testRun}` },
    });
    await expectStatus(`/api/users/${user.user.id}`, 200, {
      method: "PUT",
      token: adminToken,
      body: { is_active: false },
    });
    await userTest.test(
      "deactivation invalidates an already-issued access token",
      async () => {
        await expectStatus("/api/dashboard", 401, { token: staffToken });
        await expectStatus("/api/auth/login", 401, {
          method: "POST",
          body: { email: testEmail, password: testPassword },
        });
      },
    );
    await expectStatus(`/api/users/${user.user.id}`, 200, {
      method: "PUT",
      token: adminToken,
      body: { is_active: true },
    });
    staffToken = (
      await expectStatus("/api/auth/login", 200, {
        method: "POST",
        body: { email: testEmail, password: testPassword },
      })
    ).token;

    const driver = await expectStatus("/api/drivers", 201, {
      method: "POST",
      token: adminToken,
      body: {
        full_name: `Integration Driver ${testRun}`,
        email: driverEmail,
        password: testPassword,
        license_no: `LIC-${testRun}`,
        phone: "5550103000",
      },
    });
    created.drivers.push(driver.driver.id);
    created.users.push(driver.driver.user_id);
    const driverUser = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [driver.driver.user_id],
    );
    assert.equal(driverUser.rows[0].role, "driver");

    const duplicateLicense = await expectStatus("/api/drivers", 409, {
      method: "POST",
      token: adminToken,
      body: {
        full_name: `Duplicate Driver ${testRun}`,
        email: `${testRun}-duplicate@example.test`,
        password: testPassword,
        license_no: `LIC-${testRun}`,
        phone: "5550103001",
      },
    });
    assert.match(duplicateLicense.message, /license number already exists/i);
    const rolledBackUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [`${testRun}-duplicate@example.test`],
    );
    assert.equal(rolledBackUser.rowCount, 0);

    await expectStatus(`/api/users/${driver.driver.user_id}`, 409, {
      method: "PUT",
      token: adminToken,
      body: { role: "staff" },
    });
    driverToken = (
      await expectStatus("/api/auth/login", 200, {
        method: "POST",
        body: { email: driverEmail, password: testPassword },
      })
    ).token;
    await expectStatus("/api/dashboard", 403, { token: driverToken });
  });

  await t.test("vehicles, shipment search/filter, assignment, delivery, and history", async () => {
    const vehicle = await expectStatus("/api/vehicles", 201, {
      method: "POST",
      token: adminToken,
      body: {
        plate_no: `${testRun.toUpperCase()}V`,
        type: "Integration Van",
        capacity_kg: 20,
      },
    });
    created.vehicles.push(vehicle.vehicle.id);

    const shipment = await createShipment("delivery", 10);
    assert.match(shipment.tracking_number, /^NX-[0-9a-f]{32}$/);
    const initialHistory = await pool.query(
      "SELECT status FROM shipment_status_history WHERE shipment_id = $1",
      [shipment.id],
    );
    assert.deepEqual(initialHistory.rows.map((row) => row.status), ["pending"]);

    const search = await expectStatus(
      `/api/shipments?search=${encodeURIComponent(testRun)}`,
      200,
      { token: staffToken },
    );
    assert.ok(search.shipments.some((row) => row.id === shipment.id));
    const filtered = await expectStatus("/api/shipments?status=pending", 200, {
      token: staffToken,
    });
    assert.ok(filtered.shipments.some((row) => row.id === shipment.id));

    const assignmentPath = `/api/shipments/${shipment.id}/assign`;
    const assignmentBody = {
      driver_id: created.drivers[0],
      vehicle_id: vehicle.vehicle.id,
    };
    await expectStatus(assignmentPath, 403, {
      method: "POST",
      token: adminToken,
      body: assignmentBody,
    });
    const duplicateAssignments = await Promise.all([
      request(assignmentPath, {
        method: "POST",
        token: staffToken,
        body: assignmentBody,
      }),
      request(assignmentPath, {
        method: "POST",
        token: staffToken,
        body: assignmentBody,
      }),
    ]);
    assert.deepEqual(
      duplicateAssignments.map((result) => result.status).sort(),
      [201, 409],
    );

    await expectStatus(`/api/shipments/${shipment.id}/status`, 409, {
      method: "PATCH",
      token: driverToken,
      body: { status: "in_transit" },
    });
    await expectStatus(`/api/drivers/${created.drivers[0]}`, 409, {
      method: "PUT",
      token: adminToken,
      body: { is_active: false },
    });
    await expectStatus(`/api/vehicles/${vehicle.vehicle.id}`, 409, {
      method: "PUT",
      token: adminToken,
      body: { status: "unavailable" },
    });

    const ownShipments = await expectStatus("/api/driver/shipments", 200, {
      token: driverToken,
    });
    assert.deepEqual(ownShipments.shipments.map((row) => row.id), [
      shipment.id,
    ]);
    for (const status of ["picked_up", "in_transit", "delivered"]) {
      await expectStatus(`/api/shipments/${shipment.id}/status`, 200, {
        method: "PATCH",
        token: driverToken,
        body: { status },
      });
    }

    const state = await pool.query(
      `SELECT s.status, a.is_active, d.status AS driver_status,
              v.status AS vehicle_status
       FROM shipments s
       JOIN assignments a ON a.shipment_id = s.id
       JOIN drivers d ON d.id = a.driver_id
       JOIN vehicles v ON v.id = a.vehicle_id
       WHERE s.id = $1`,
      [shipment.id],
    );
    assert.deepEqual(state.rows[0], {
      status: "delivered",
      is_active: false,
      driver_status: "available",
      vehicle_status: "available",
    });
    const history = await pool.query(
      "SELECT status FROM shipment_status_history WHERE shipment_id = $1 ORDER BY id",
      [shipment.id],
    );
    assert.deepEqual(
      history.rows.map((row) => row.status),
      ["pending", "assigned", "picked_up", "in_transit", "delivered"],
    );
  });

  await t.test("concurrent assignment and resource deactivation stay consistent", async () => {
    const vehicleId = created.vehicles[0];
    const driverId = created.drivers[0];
    const driverRaceShipment = await createShipment("driver-race", 5);
    const [driverAssignment, driverDeactivation] = await Promise.all([
      request(`/api/shipments/${driverRaceShipment.id}/assign`, {
        method: "POST",
        token: staffToken,
        body: { driver_id: driverId, vehicle_id: vehicleId },
      }),
      request(`/api/drivers/${driverId}`, {
        method: "PUT",
        token: adminToken,
        body: { is_active: false },
      }),
    ]);

    if (driverAssignment.status === 201) {
      assert.equal(driverDeactivation.status, 409);
      await expectStatus(`/api/shipments/${driverRaceShipment.id}/cancel`, 200, {
        method: "PATCH",
        token: staffToken,
      });
    } else {
      assert.equal(driverAssignment.status, 409);
      assert.equal(driverDeactivation.status, 200);
      await expectStatus(`/api/drivers/${driverId}`, 200, {
        method: "PUT",
        token: adminToken,
        body: { is_active: true },
      });
      driverToken = (
        await expectStatus("/api/auth/login", 200, {
          method: "POST",
          body: { email: driverEmail, password: testPassword },
        })
      ).token;
    }

    const driverState = await pool.query(
      `SELECT u.is_active, d.status,
              EXISTS (SELECT 1 FROM assignments a
                      WHERE a.driver_id = d.id AND a.is_active = TRUE) AS assigned
       FROM drivers d JOIN users u ON u.id = d.user_id WHERE d.id = $1`,
      [driverId],
    );
    assert.ok(
      (driverState.rows[0].assigned &&
        driverState.rows[0].is_active &&
        driverState.rows[0].status === "busy") ||
        (!driverState.rows[0].assigned &&
          driverState.rows[0].is_active &&
          driverState.rows[0].status === "available"),
    );

    const vehicleRaceShipment = await createShipment("vehicle-race", 5);
    const [vehicleAssignment, vehicleDeactivation] = await Promise.all([
      request(`/api/shipments/${vehicleRaceShipment.id}/assign`, {
        method: "POST",
        token: staffToken,
        body: { driver_id: driverId, vehicle_id: vehicleId },
      }),
      request(`/api/vehicles/${vehicleId}`, {
        method: "PUT",
        token: adminToken,
        body: { status: "unavailable" },
      }),
    ]);

    if (vehicleAssignment.status === 201) {
      assert.equal(vehicleDeactivation.status, 409);
      await expectStatus(`/api/shipments/${vehicleRaceShipment.id}/cancel`, 200, {
        method: "PATCH",
        token: staffToken,
      });
    } else {
      assert.equal(vehicleAssignment.status, 409);
      assert.equal(vehicleDeactivation.status, 200);
      await expectStatus(`/api/vehicles/${vehicleId}`, 200, {
        method: "PUT",
        token: adminToken,
        body: { status: "available" },
      });
    }

    const vehicleState = await pool.query(
      `SELECT v.status,
              EXISTS (SELECT 1 FROM assignments a
                      WHERE a.vehicle_id = v.id AND a.is_active = TRUE) AS assigned
       FROM vehicles v WHERE v.id = $1`,
      [vehicleId],
    );
    assert.ok(
      (vehicleState.rows[0].assigned &&
        vehicleState.rows[0].status === "in_use") ||
        (!vehicleState.rows[0].assigned &&
          vehicleState.rows[0].status === "available"),
    );
  });

  await t.test("failed delivery, cancellation, capacity, and dashboard", async () => {
    const vehicle = await pool.query(
      "SELECT id FROM vehicles WHERE id = ANY($1::int[])",
      [created.vehicles],
    );
    const failedShipment = await createShipment("failed", 25);
    await expectStatus(`/api/shipments/${failedShipment.id}/assign`, 409, {
      method: "POST",
      token: staffToken,
      body: { driver_id: created.drivers[0], vehicle_id: vehicle.rows[0].id },
    });

    await expectStatus(`/api/vehicles/${vehicle.rows[0].id}`, 200, {
      method: "PUT",
      token: adminToken,
      body: { capacity_kg: 50 },
    });
    await expectStatus(`/api/shipments/${failedShipment.id}/assign`, 201, {
      method: "POST",
      token: staffToken,
      body: { driver_id: created.drivers[0], vehicle_id: vehicle.rows[0].id },
    });
    await expectStatus(`/api/shipments/${failedShipment.id}/status`, 200, {
      method: "PATCH",
      token: driverToken,
      body: { status: "picked_up" },
    });
    await expectStatus(`/api/shipments/${failedShipment.id}/status`, 400, {
      method: "PATCH",
      token: driverToken,
      body: { status: "failed" },
    });
    await expectStatus(`/api/shipments/${failedShipment.id}/status`, 200, {
      method: "PATCH",
      token: driverToken,
      body: { status: "failed", note: "Integration failure reason" },
    });

    const cancelledShipment = await createShipment("cancel", 5);
    await expectStatus(`/api/shipments/${cancelledShipment.id}/assign`, 201, {
      method: "POST",
      token: staffToken,
      body: { driver_id: created.drivers[0], vehicle_id: vehicle.rows[0].id },
    });
    const cancelled = await expectStatus(
      `/api/shipments/${cancelledShipment.id}/cancel`,
      200,
      { method: "PATCH", token: staffToken },
    );
    assert.equal(cancelled.shipment.status, "cancelled");

    const dashboard = await expectStatus("/api/dashboard", 200, {
      token: staffToken,
    });
    for (const key of [
      "total_shipments",
      "active_shipments",
      "delivered_shipments",
      "failed_shipments",
      "available_drivers",
      "busy_drivers",
      "inactive_drivers",
      "available_vehicles",
      "in_use_vehicles",
      "unavailable_vehicles",
    ]) {
      assert.equal(typeof dashboard.data[key], "number", key);
    }
    assert.ok(
      dashboard.data.recent_shipments.some(
        (row) => row.id === cancelledShipment.id && "receiver_name" in row,
      ),
    );
  });

  await t.test("public tracking privacy and per-IP rate limit", async () => {
    const shipment = await pool.query(
      "SELECT tracking_number FROM shipments WHERE id = $1",
      [created.shipments[0]],
    );
    const valid = await expectStatus(
      `/api/track/${shipment.rows[0].tracking_number}`,
      200,
    );
    assert.deepEqual(
      Object.keys(valid.data).sort(),
      ["destination", "origin", "status", "timeline", "tracking_number"],
    );
    assert.ok(
      valid.data.timeline.every(
        (event) =>
          Object.keys(event).sort().join(",") === "changed_at,status",
      ),
    );
    await expectStatus(`/api/track/NO-SUCH-${testRun}`, 404);

    for (let count = 0; count < 28; count += 1) {
      const response = await request(
        `/api/track/${shipment.rows[0].tracking_number}`,
      );
      assert.equal(response.status, 200);
    }
    await expectStatus(`/api/track/${shipment.rows[0].tracking_number}`, 429);
  });

  await t.test("logout invalidates the previously issued token", async () => {
    await expectStatus("/api/auth/logout", 200, {
      method: "POST",
      token: adminToken,
    });
    await expectStatus("/api/dashboard", 401, { token: adminToken });
  });
});
