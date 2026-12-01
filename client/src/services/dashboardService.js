import { apiRequest } from "../lib/api";

export function getDashboardSummary() {
  return apiRequest("/api/dashboard/summary");
}
