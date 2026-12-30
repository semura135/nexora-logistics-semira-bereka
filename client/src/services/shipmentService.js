import { apiRequest } from "../lib/api";

export function getShipments() {
  return apiRequest("/api/shipments");
}

export function getMyShipments() {
  return apiRequest("/api/driver/shipments");
}

export function createShipment(shipment) {
  return apiRequest("/api/shipments", {
    method: "POST",
    body: JSON.stringify(shipment),
  });
}

export function updateShipment(id, shipment) {
  return apiRequest(`/api/shipments/${id}`, {
    method: "PUT",
    body: JSON.stringify(shipment),
  });
}

export function cancelShipment(id, note) {
  return apiRequest(`/api/shipments/${id}/cancel`, {
    method: "PATCH",
    body: JSON.stringify({ note }),
  });
}

export function assignShipment(id, assignment) {
  return apiRequest(`/api/shipments/${id}/assign`, {
    method: "POST",
    body: JSON.stringify(assignment),
  });
}

export function updateShipmentStatus(id, status, note = "") {
  return apiRequest(`/api/shipments/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, note }),
  });
}
