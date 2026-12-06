import { apiRequest } from "../lib/api";

export function getDrivers() {
  return apiRequest("/api/drivers");
}

export function createDriver(driver) {
  return apiRequest("/api/drivers", {
    method: "POST",
    body: JSON.stringify(driver),
  });
}

export function updateDriver(id, driver) {
  return apiRequest(`/api/drivers/${id}`, {
    method: "PUT",
    body: JSON.stringify(driver),
  });
}
