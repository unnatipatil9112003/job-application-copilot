import { apiRequest } from "./client";

export function registerUser({ name, email, password }) {
  return apiRequest("/auth/register/", {
    method: "POST",
    body: { name, email, password },
    auth: false,
  });
}

export function loginUser({ email, password }) {
  return apiRequest("/auth/login/", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function fetchMe() {
  return apiRequest("/auth/me/");
}

export function updateMe(payload) {
  return apiRequest("/auth/me/", {
    method: "PATCH",
    body: payload,
  });
}

export function deleteMe() {
  return apiRequest("/auth/me/", {
    method: "DELETE",
  });
}

export function fetchHealth() {
  return apiRequest("/health/", { auth: false });
}
