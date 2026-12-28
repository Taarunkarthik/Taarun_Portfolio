import { get, put } from "@vercel/blob";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
const env = process.env;
const eq = (a, b) =>
  typeof a === "string" &&
  !!b &&
  Buffer.byteLength(a) === Buffer.byteLength(b) &&
  timingSafeEqual(Buffer.from(a), Buffer.from(b));
const sign = (t) =>
  createHmac("sha256", env.SESSION_SECRET).update(String(t)).digest("hex");
const clean = (s, n) => (typeof s === "string" ? s.trim().slice(0, n) : "");
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private,no-store");
  const send = (code, data) => res.status(code).json(data);
  const body = req.body || {},
    post = req.method === "POST";
  if (
    post &&
    (!req.headers["content-type"]?.startsWith("application/json") ||
      JSON.stringify(body).length > 30000)
  )
    return send(400, {});
  if (!env.BLOB_READ_WRITE_TOKEN || !env.ADMIN_PASSWORD || !env.SESSION_SECRET)
    return send(503, { offline: true });
  const [, time, sig] =
    req.headers.cookie?.match(/(?:^|; )studio=(\d+)\.([a-f0-9]+)/) || [];
  const admin = Number(time) > Date.now() && eq(sig, sign(time));
  if (post && body.login) {
    if (!eq(body.login, env.ADMIN_PASSWORD)) return send(403, {});
    const t = Date.now() + 3600000;
    res.setHeader(
      "Set-Cookie",
      "studio=" +
        t +
        "." +
        sign(t) +
        "; Path=/api; Secure; HttpOnly; SameSite=Strict; Max-Age=3600",
    );
    return send(200, { ok: true });
  }
  if (post && body.logout) {
    res.setHeader(
      "Set-Cookie",
      "studio=; Path=/api; Secure; HttpOnly; SameSite=Strict; Max-Age=0",
    );
    return send(200, {});
  }
  const key = "studio/data.json";
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const file = await get(key, { access: "private", useCache: false });
      const data = file
        ? await new Response(file.stream).json()
        : { entries: [], visits: [], links: {}, projects: [] };
      if (!post) {
        if (req.query.admin) return admin ? send(200, data) : send(401, {});
        return send(200, {
          entries: data.entries.filter((e) => e.approved),
          projects: data.projects,
          links: data.links,
        });
      }
      if (body.hit) {
        data.visits.unshift({
          at: new Date().toISOString(),
          link: clean(body.hit, 50),
        });
        data.visits.length = Math.min(data.visits.length, 500);
      } else if (body.message) {
        let name = clean(body.name, 50),
          message = clean(body.message, 400);
        if (!name || !message) return send(400, {});
        if (data.entries.length >= 500) return send(429, {});
        data.entries.unshift({
          id: randomUUID(),
          name,
          message,
          approved: false,
        });
      } else if (!admin) return send(401, {});
      else if (body.id) {
        data.entries = data.entries.filter((e) => {
          if (e.id !== body.id) return true;
          e.approved = true;
          return body.approve === true;
        });
      } else if (
        Array.isArray(body.projects) &&
        body.projects.every(
          (p) =>
            Array.isArray(p) &&
            p.length >= 4 &&
            p.every((s) => typeof s === "string") &&
            /^[\w.-]+$/.test(p[1]) &&
            (!p[4] || p[4].startsWith("https://")),
        ) &&
        body.links &&
        typeof body.links === "object" &&
        !Array.isArray(body.links) &&
        Object.values(body.links).every((s) => typeof s === "string")
      ) {
        data.projects = body.projects;
        data.links = body.links;
      } else return send(400, {});
      await put(key, JSON.stringify(data), {
        access: "private",
        addRandomSuffix: false,
        ...(file ? { ifMatch: file.blob.etag } : {}),
      });
      return send(200, { ok: true });
    } catch (error) {
      if (attempt === 3) return send(503, { offline: true });
    }
  }
}
