import { apiRequest } from "../lib/api";

export function getDrivers() {
  return apiRequest("/api/drivers");
}
