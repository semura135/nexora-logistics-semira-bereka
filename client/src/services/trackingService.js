import { apiRequest } from "../lib/api";

export function trackShipment(trackingNumber) {
  return apiRequest(`/api/public/track/${encodeURIComponent(trackingNumber)}`);
}
