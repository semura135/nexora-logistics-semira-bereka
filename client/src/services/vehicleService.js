import { apiRequest } from "../lib/api";

export function getVehicles() {
  return apiRequest("/api/vehicles");
}

export function createVehicle(vehicle) {
  return apiRequest("/api/vehicles", {
    method: "POST",
    body: JSON.stringify(vehicle),
  });
}

export function updateVehicle(id, vehicle) {
  return apiRequest(`/api/vehicles/${id}`, {
    method: "PUT",
    body: JSON.stringify(vehicle),
  });
}
