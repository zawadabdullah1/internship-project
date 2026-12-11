import { Router } from "express";
import {
  createRequireAuth,
  getSessionToken,
  SESSION_COOKIE_NAME,
} from "../middleware/requireAuth.js";
import {
  createSession,
  deleteSession,
  hashPassword,
  verifyPassword,
} from "../services/authService.js";
import { ApiError } from "../services/leadValidation.js";
import { validateLogin, validateRegistration } from "../services/authValidation.js";

const COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const genericLoginError = "Email or password is incorrect.";

function setSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.append(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${COOKIE_MAX_AGE_SECONDS}${secure}`,
  );
}

function clearSessionCookie(response) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.append(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/api; Max-Age=0${secure}`,
  );
}

export function createAuthRouter({ poolProvider } = {}) {
  if (typeof poolProvider !== "function") {
    throw new TypeError("A database pool provider is required.");
  }

  const router = Router();
  const requireAuth = createRequireAuth(poolProvider);

  router.post("/register", async (request, response) => {
    const { id, name, email, password } = validateRegistration(request.body);
    const passwordHash = await hashPassword(password);
    const pool = poolProvider();
    try {
      await pool.execute(
        "INSERT INTO users (id, name, email, password_hash, account_status) VALUES (?, ?, ?, ?, 'pending')",
        [id, name, email, passwordHash],
      );
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        throw new ApiError(409, "An account with this email already exists.");
      }
      throw error;
    }
    const token = await createSession(pool, id);
    setSessionCookie(response, token);
    response.status(201).json({
      user: {
        id,
        name,
        email,
        role: "user",
        accountStatus: "pending",
      },
    });
  });

  router.post("/login", async (request, response) => {
    const { email, password } = validateLogin(request.body);
    const pool = poolProvider();
    const [rows] = await pool.execute(
      "SELECT id, name, email, role, account_status, password_hash FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      throw new ApiError(401, genericLoginError);
    }
    const token = await createSession(pool, user.id);
    setSessionCookie(response, token);
    response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        accountStatus: user.account_status,
      },
    });
  });

  router.post("/logout", async (request, response) => {
    const token = getSessionToken(request);
    if (token) await deleteSession(poolProvider(), token);
    clearSessionCookie(response);
    response.status(204).end();
  });

  router.get("/me", requireAuth, (request, response) => {
    response.json({ user: request.user });
  });

  return router;
}
