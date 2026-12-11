import { getSessionUser, hashSessionToken } from "../services/authService.js";
import { ApiError } from "../services/leadValidation.js";

export const SESSION_COOKIE_NAME = "leadflow_session";
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

function readCookie(request, name) {
  const header = request.headers.cookie;
  if (!header) return null;

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    const value = part.slice(separator + 1).trim();
    return tokenPattern.test(value) ? value : null;
  }
  return null;
}

export function getSessionToken(request) {
  return readCookie(request, SESSION_COOKIE_NAME);
}

export function requireTrustedOrigin(request, _response, next) {
  const origin = request.get("origin");
  if (
    origin &&
    !request.app.locals.frontendOrigins.includes(origin)
  ) {
    return next(new ApiError(403, "Request origin is not allowed."));
  }
  return next();
}

export function createRequireAuth(poolProvider) {
  return async function requireAuth(request, _response, next) {
    try {
      const token = getSessionToken(request);
      if (!token) throw new ApiError(401, "Please sign in to continue.");
      const user = await getSessionUser(poolProvider(), token);
      if (!user) throw new ApiError(401, "Your session has expired. Please sign in again.");
      request.user = user;
      request.sessionTokenHash = hashSessionToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireAdmin(request, _response, next) {
  if (request.user?.role !== "admin") {
    return next(new ApiError(403, "Administrator access is required."));
  }
  return next();
}

export function requireApprovedAccount(request, _response, next) {
  if (request.user?.accountStatus !== "approved") {
    const message =
      request.user?.accountStatus === "rejected"
        ? "Your account registration was not approved."
        : "Your account is awaiting administrator approval.";
    return next(new ApiError(403, message));
  }
  return next();
}
