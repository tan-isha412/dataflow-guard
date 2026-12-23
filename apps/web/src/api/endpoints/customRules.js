import { apiClient } from "../client.js";

export function listCustomRules() {
  return apiClient.get("/custom-rules").then((res) => res.data);
}

export function createCustomRule(rule) {
  return apiClient.post("/custom-rules", rule).then((res) => res.data);
}

export function updateCustomRule(id, updates) {
  return apiClient.patch(`/custom-rules/${id}`, updates).then((res) => res.data);
}

export function deleteCustomRule(id) {
  return apiClient.delete(`/custom-rules/${id}`).then((res) => res.data);
}
