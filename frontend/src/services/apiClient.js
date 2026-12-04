const defaultApiBaseUrl =
  typeof window === "undefined"
    ? "http://localhost:3001/api"
    : `${window.location.protocol}//${window.location.hostname}:3001/api`;
const API_BASE_URL = import.meta.env?.VITE_API_URL || defaultApiBaseUrl;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (response.status === 204) return null;

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error ?? `The request failed with status ${response.status}.`,
      response.status,
    );
  }
  return payload;
}
