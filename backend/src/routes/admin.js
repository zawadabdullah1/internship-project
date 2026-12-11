import { Router } from "express";
import { ApiError } from "../services/leadValidation.js";

const userIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const roles = new Set(["user", "admin"]);

function validateUserId(id) {
  if (!userIdPattern.test(id)) throw new ApiError(400, "User ID is invalid.");
}

async function withLockedUsers(pool, operation) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [users] = await connection.query(
      "SELECT id, role FROM users ORDER BY id FOR UPDATE",
    );
    const result = await operation(connection, users);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export function createAdminRouter({ poolProvider } = {}) {
  if (typeof poolProvider !== "function") {
    throw new TypeError("A database pool provider is required.");
  }

  const router = Router();

  router.get("/users", async (_request, response) => {
    const [users] = await poolProvider().query(
      `SELECT users.id, users.name, users.email, users.role,
              users.created_at, COUNT(leads.id) AS lead_count
       FROM users
       LEFT JOIN leads ON leads.owner_id = users.id
       GROUP BY users.id, users.name, users.email, users.role, users.created_at
       ORDER BY users.created_at DESC, users.email ASC`,
    );
    response.json({
      data: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
        leadCount: Number(user.lead_count),
      })),
    });
  });

  router.patch("/users/:id/role", async (request, response) => {
    const { id } = request.params;
    const { role } = request.body ?? {};
    validateUserId(id);
    if (!roles.has(role)) {
      throw new ApiError(400, "Role must be user or admin.");
    }

    const user = await withLockedUsers(poolProvider(), async (connection, users) => {
      const target = users.find((candidate) => candidate.id === id);
      if (!target) throw new ApiError(404, "User not found.");
      if (id === request.user.id && role !== "admin") {
        throw new ApiError(409, "You cannot remove your own administrator role.");
      }
      if (
        target.role === "admin" &&
        role !== "admin" &&
        users.filter((candidate) => candidate.role === "admin").length <= 1
      ) {
        throw new ApiError(409, "The last administrator cannot be demoted.");
      }

      await connection.execute("UPDATE users SET role = ? WHERE id = ?", [
        role,
        id,
      ]);
      return { id, role };
    });

    response.json({ user });
  });

  router.delete("/users/:id", async (request, response) => {
    const { id } = request.params;
    validateUserId(id);
    if (id === request.user.id) {
      throw new ApiError(409, "You cannot delete your own account here.");
    }

    await withLockedUsers(poolProvider(), async (connection, users) => {
      const target = users.find((candidate) => candidate.id === id);
      if (!target) throw new ApiError(404, "User not found.");
      if (
        target.role === "admin" &&
        users.filter((candidate) => candidate.role === "admin").length <= 1
      ) {
        throw new ApiError(409, "The last administrator cannot be deleted.");
      }
      await connection.execute("DELETE FROM users WHERE id = ?", [id]);
    });

    response.status(204).end();
  });

  return router;
}
