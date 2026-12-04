import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

const STORE = "sitio";
const KEY = "visit_count";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

async function readCount(store: ReturnType<typeof getStore>): Promise<number> {
  const raw = await store.get(KEY, { type: "text" });
  if (!raw) return 0;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  const store = getStore(STORE);

  if (req.method === "GET") {
    const total = await readCount(store);
    return Response.json({ total }, { headers: { ...cors, "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    const total = (await readCount(store)) + 1;
    await store.set(KEY, String(total));
    return Response.json({ total }, { headers: { ...cors, "Cache-Control": "no-store" } });
  }

  return new Response("Method not allowed", { status: 405, headers: { ...cors, Allow: "GET, POST" } });
};

export const config: Config = { path: "/api/visitas" };