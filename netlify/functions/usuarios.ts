import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";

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

function identityConfig() {
  const token = process.env.NETLIFY_ACCESS_TOKEN;
  const siteId = process.env.SITE_ID || process.env.NETLIFY_SITE_ID;
  if (!token || !siteId) return null;
  return {
    token,
    base: `https://api.netlify.com/api/v1/sites/${siteId}/identity/users`,
  };
}

async function api(path = "", init?: RequestInit) {
  const cfg = identityConfig();
  if (!cfg) throw new Error("missing_config");
  const res = await fetch(`${cfg.base}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { res, body };
}

const publicUser = (row: { id?: string; email?: string; created_at?: string }) => ({
  id: row.id,
  email: row.email,
  createdAt: row.created_at,
});

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  if (!(await requireAdmin())) {
    return Response.json({ error: "No tienes permiso para administrar usuarios." }, { status: 403, headers: cors });
  }

  try {
    if (req.method === "GET") {
      const { res, body } = await api();
      if (!res.ok) {
        return Response.json({ error: "No fue posible listar usuarios." }, { status: res.status, headers: cors });
      }
      const users = Array.isArray(body) ? body.map(publicUser) : [];
      return Response.json({ users }, { headers: { ...cors, "Cache-Control": "no-store" } });
    }

    if (req.method === "POST") {
      const payload = await req.json().catch(() => ({}));
      const email = typeof payload.email === "string" ? payload.email.trim() : "";
      const password = typeof payload.password === "string" ? payload.password : "";
      if (!email || !password || password.length < 8) {
        return Response.json({ error: "Correo y contraseña (mín. 8 caracteres) son obligatorios." }, { status: 400, headers: cors });
      }
      const { res, body } = await api("", {
        method: "POST",
        body: JSON.stringify({ email, password, confirm: true }),
      });
      if (!res.ok) {
        const message = body?.message || body?.error || "No fue posible crear el usuario.";
        return Response.json({ error: message }, { status: res.status, headers: cors });
      }
      return Response.json({ user: publicUser(body) }, { status: 201, headers: cors });
    }

    if (req.method === "PATCH") {
      const payload = await req.json().catch(() => ({}));
      const id = typeof payload.id === "string" ? payload.id : "";
      const password = typeof payload.password === "string" ? payload.password : "";
      if (!id || !password || password.length < 8) {
        return Response.json({ error: "Indica el usuario y una contraseña de al menos 8 caracteres." }, { status: 400, headers: cors });
      }
      const { res, body } = await api(`/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        return Response.json({ error: body?.message || "No fue posible actualizar la contraseña." }, { status: res.status, headers: cors });
      }
      return Response.json({ user: publicUser(body) }, { headers: cors });
    }

    if (req.method === "DELETE") {
      const payload = await req.json().catch(() => ({}));
      const id = typeof payload.id === "string" ? payload.id : "";
      if (!id) {
        return Response.json({ error: "Indica el usuario a eliminar." }, { status: 400, headers: cors });
      }
      const { res, body } = await api(`/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        return Response.json({ error: body?.message || "No fue posible eliminar el usuario." }, { status: res.status, headers: cors });
      }
      return Response.json({ ok: true }, { headers: cors });
    }

    return new Response("Method not allowed", { status: 405, headers: { ...cors, Allow: "GET, POST, PATCH, DELETE, OPTIONS" } });
  } catch (error) {
    if (error instanceof Error && error.message === "missing_config") {
      return Response.json(
        { error: "Falta configurar NETLIFY_ACCESS_TOKEN, SITE_ID y SIAC_IDENTITY_ADMINS en Netlify." },
        { status: 503, headers: cors },
      );
    }
    console.error("usuarios:", error);
    return Response.json({ error: "Error al procesar la solicitud." }, { status: 500, headers: cors });
  }
};

export const config: Config = { path: "/api/usuarios" };