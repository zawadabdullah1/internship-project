import { randomUUID } from "node:crypto";
import { ApiError } from "./leadValidation.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "A request object is required.");
  }
}

export function validateRegistration(body) {
  requireObject(body);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (!name || name.length > 80) {
    throw new ApiError(400, "Name is required and must be at most 80 characters.");
  }
  if (!emailPattern.test(email) || email.length > 254) {
    throw new ApiError(400, "Enter a valid email address.");
  }
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128
  ) {
    throw new ApiError(400, "Password must be between 12 and 128 characters.");
  }

  return { id: randomUUID(), name, email, password };
}

export function validateLogin(body) {
  requireObject(body);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (!emailPattern.test(email) || email.length > 254) {
    throw new ApiError(400, "Enter a valid email address.");
  }
  if (typeof password !== "string" || password.length === 0 || password.length > 128) {
    throw new ApiError(400, "Enter your password.");
  }
  return { email, password };
}
