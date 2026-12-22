import { apiRequest } from "./client";

export function listApplications(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return apiRequest(`/applications/${qs ? `?${qs}` : ""}`);
}

export function getApplication(id) {
  return apiRequest(`/applications/${id}/`);
}

export function createApplication(payload) {
  return apiRequest("/applications/", {
    method: "POST",
    body: payload,
  });
}

export function updateApplication(id, payload) {
  return apiRequest(`/applications/${id}/`, {
    method: "PATCH",
    body: payload,
  });
}

export function updateApplicationStatus(id, status) {
  return apiRequest(`/applications/${id}/status/`, {
    method: "PATCH",
    body: { status },
  });
}

export function deleteApplication(id) {
  return apiRequest(`/applications/${id}/`, {
    method: "DELETE",
  });
}
