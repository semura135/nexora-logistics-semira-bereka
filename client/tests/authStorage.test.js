import assert from "node:assert/strict";
import { test } from "node:test";
import { clearStoredAuth, readStoredUser } from "../src/context/authStorage.js";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

const validUser = {
  id: 1,
  fullName: "Demo Admin",
  email: "admin@example.test",
  role: "admin",
};

test("reads a valid cached user", () => {
  const storage = new MemoryStorage();
  storage.setItem("nexora_token", "token");
  storage.setItem("nexora_user", JSON.stringify(validUser));

  assert.deepEqual(readStoredUser(storage), validUser);
});

test("clears malformed or incomplete cached authentication", () => {
  for (const savedUser of ["{", JSON.stringify({ ...validUser, role: "other" })]) {
    const storage = new MemoryStorage();
    storage.setItem("nexora_token", "token");
    storage.setItem("nexora_user", savedUser);

    assert.equal(readStoredUser(storage), null);
    assert.equal(storage.getItem("nexora_token"), null);
    assert.equal(storage.getItem("nexora_user"), null);
  }

  const partialStorage = new MemoryStorage();
  partialStorage.setItem("nexora_user", JSON.stringify(validUser));
  assert.equal(readStoredUser(partialStorage), null);
  assert.equal(partialStorage.getItem("nexora_user"), null);
});

test("clears both cached credentials", () => {
  const storage = new MemoryStorage();
  storage.setItem("nexora_token", "token");
  storage.setItem("nexora_user", JSON.stringify(validUser));

  clearStoredAuth(storage);

  assert.equal(storage.getItem("nexora_token"), null);
  assert.equal(storage.getItem("nexora_user"), null);
});
