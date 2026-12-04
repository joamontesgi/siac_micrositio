import type { Config } from "@netlify/functions";
import { AuthError, admin, getUser } from "@netlify/identity";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const DEFAULT_IDENTITY_ADMINS = ["joamontesgi@unal.edu.co"];

function adminEmails(): string[] {
  const fromEnv = (process.env.SIAC_IDENTITY_ADMINS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return [...new Set([...DEFAULT_IDENTITY_ADMINS, ...fromEnv])];
}

async function requireAdmin() {
  const user = await getUser();
  const email = user?.email?.toLowerCase();
  if (!email || !adminEmails().includes(email)) return null;
  return user;
}

const publicUser = (row: { id?: string; email?: string; createdAt?: string }) => ({
  id: row.id,
  email: row.email,
  createdAt: row.createdAt,
});

function translate(message: string): string {
  if (/already (been )?registered|already exists/i.test(message)) return "Ya existe un usuario con ese correo.";
  if (/password/i.test(message)) return "La contraseña no es válida. Usa al menos 8 caracteres.";
  if (/email/i.test(message)) return "El correo no es válido.";
  return message;
}

function failure(error: unknown, fallback: string) {
  const status = error instanceof AuthError && error.status && error.status >= 400 ? error.status : 500;
  const message = error instanceof AuthError && status < 500 && error.message ? translate(error.message) : fallback;
  if (status >= 500) console.error("usuarios:", error);
  return Response.json({ error: message }, { status, headers: cors });
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  if (!(await requireAdmin())) {
    return Response.json({ error: "No tienes permiso para administrar usuarios." }, { status: 403, headers: cors });
  }

  if (req.method === "GET") {
    try {
      const users: Awaited<ReturnType<typeof admin.listUsers>> = [];
      const perPage = 500; // Identity API rejects per_page above 500
      for (let page = 1; page <= 50; page++) {
        const batch = await admin.listUsers({ page, perPage });
        users.push(...batch);
        if (batch.length < perPage) break;
      }
      return Response.json({ users: users.map(publicUser) }, { headers: { ...cors, "Cache-Control": "no-store" } });
    } catch (error) {
      return failure(error, "No fue posible listar usuarios.");
    }
  }

  if (req.method === "POST") {
    const payload = await req.json().catch(() => ({}));
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const password = typeof payload.password === "string" ? payload.password : "";
    if (!email || !password || password.length < 8) {
      return Response.json({ error: "Correo y contraseña (mín. 8 caracteres) son obligatorios." }, { status: 400, headers: cors });
    }
    try {
      const user = await admin.createUser({ email, password });
      return Response.json({ user: publicUser(user) }, { status: 201, headers: cors });
    } catch (error) {
      return failure(error, "No fue posible crear el usuario.");
    }
  }

  if (req.method === "PATCH") {
    const payload = await req.json().catch(() => ({}));
    const id = typeof payload.id === "string" ? payload.id : "";
    const password = typeof payload.password === "string" ? payload.password : "";
    if (!id || !password || password.length < 8) {
      return Response.json({ error: "Indica el usuario y una contraseña de al menos 8 caracteres." }, { status: 400, headers: cors });
    }
    try {
      const user = await admin.updateUser(id, { password });
      return Response.json({ user: publicUser(user) }, { headers: cors });
    } catch (error) {
      return failure(error, "No fue posible actualizar la contraseña.");
    }
  }

  if (req.method === "DELETE") {
    const payload = await req.json().catch(() => ({}));
    const id = typeof payload.id === "string" ? payload.id : "";
    if (!id) {
      return Response.json({ error: "Indica el usuario a eliminar." }, { status: 400, headers: cors });
    }
    try {
      await admin.deleteUser(id);
      return Response.json({ ok: true }, { headers: cors });
    } catch (error) {
      return failure(error, "No fue posible eliminar el usuario.");
    }
  }

  return new Response("Method not allowed", { status: 405, headers: { ...cors, Allow: "GET, POST, PATCH, DELETE, OPTIONS" } });
};

export const config: Config = { path: "/api/usuarios" };