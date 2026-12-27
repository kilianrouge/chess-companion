/* Server for the chess app: accounts by name, linked devices, saved progress, and the relay to Albert.
   There are no passwords: whoever types a name opens that account. Keep nothing sensitive here. */
const SITE = "https://kilianrouge.github.io";
const ALBERT = "https://albert.api.etalab.gouv.fr/v1/chat/completions";
const MAX_USERS = 300, MAX_DEVICES = 20, MAX_DATA = 1500000;
const cors = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization,content-type,x-device,x-rev", "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS", "Access-Control-Max-Age": "86400", Vary: "Origin" };
const reply = (status, body) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

let ready;
const tables = db => ready ||= db.batch([
  db.prepare("CREATE TABLE IF NOT EXISTS users (slug TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT, rev INTEGER NOT NULL DEFAULT 0, updated INTEGER)"),
  db.prepare("CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, slug TEXT NOT NULL, seen INTEGER)"),
  db.prepare("CREATE INDEX IF NOT EXISTS by_user ON devices (slug)")
]).catch(e => { ready = null; throw e; });

/* "Kilian", " kilian " and "KILIAN" are the same account */
const clean = n => String(n || "").normalize("NFKC").replace(/\s+/g, " ").trim();
const slugOf = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* progress is stored and returned as text, without parsing it, to stay within the free plan's processor time */
async function account(db, device, created = false) {
  const u = await db.prepare("SELECT u.name, u.slug, u.data, u.rev, (SELECT COUNT(*) FROM devices d2 WHERE d2.slug = u.slug) AS n FROM devices d JOIN users u ON u.slug = d.slug WHERE d.id = ?").bind(device).first();
  if (!u) return reply(200, { name: null });
  return reply(200, `{"name":${JSON.stringify(u.name)},"slug":${JSON.stringify(u.slug)},"rev":${u.rev},"devices":${u.n},"created":${created},"data":${u.data || "null"}}`);
}
async function same(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), [x, y] = [await h(a), await h(b)];
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0;
}
async function coach(req, env) {
  const pass = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (!env.ALBERT_KEY || !env.COACH_PASS || !(await same(pass, env.COACH_PASS))) return reply(401, { error: "wrong passphrase" });
  let b; try { b = await req.json(); } catch { return reply(400, { error: "bad request" }); }
  if (!Array.isArray(b.messages) || JSON.stringify(b.messages).length > 40000) return reply(400, { error: "bad request" });
  const r = await fetch(ALBERT, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.ALBERT_KEY },
    body: JSON.stringify({ model: String(b.model || "openweight-medium"), messages: b.messages, temperature: .2, max_tokens: 700 }) });
  // a refused Albert key must not look like a wrong passphrase
  return reply(r.status === 401 || r.status === 403 ? 502 : r.status, await r.text());
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const path = new URL(req.url).pathname.replace(/\/+$/, ""), route = req.method + " " + path;
    try {
      if (route === "POST /coach/chat/completions") return await coach(req, env);
      if (!["GET /me", "POST /join", "POST /leave", "PUT /data"].includes(route)) return reply(404, { error: "not found" });
      const device = req.headers.get("X-Device") || "", db = env.DB, now = Date.now();
      if (!/^[a-f0-9-]{32,40}$/.test(device)) return reply(400, { error: "bad device" });
      await tables(db);
      if (route === "GET /me") return await account(db, device);
      if (route === "POST /leave") { await db.prepare("DELETE FROM devices WHERE id = ?").bind(device).run(); return reply(200, { name: null }); }
      if (route === "POST /join") {
        let name; try { name = clean((await req.json()).name); } catch { return reply(400, { error: "bad request" }); }
        if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]{0,29}$/u.test(name)) return reply(400, { error: "bad name" });
        const slug = slugOf(name);
        const add = await db.prepare("INSERT INTO users (slug, name, updated) SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM users) < ?4 ON CONFLICT (slug) DO NOTHING").bind(slug, name, now, MAX_USERS).run();
        const created = add.meta.changes > 0;
        if (!created && !(await db.prepare("SELECT 1 FROM users WHERE slug = ?").bind(slug).first())) return reply(507, { error: "full" });
        await db.batch([
          db.prepare("INSERT INTO devices (id, slug, seen) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET slug = ?2, seen = ?3").bind(device, slug, now),
          db.prepare("DELETE FROM devices WHERE slug = ?1 AND id NOT IN (SELECT id FROM devices WHERE slug = ?1 ORDER BY seen DESC LIMIT ?2)").bind(slug, MAX_DEVICES)
        ]);
        return await account(db, device, created);
      }
      // PUT /data: refused with 409 if another device saved in the meantime
      const text = await req.text(), rev = Number(req.headers.get("X-Rev"));
      if (!text.startsWith("{") || !text.endsWith("}") || text.length > MAX_DATA || !Number.isInteger(rev)) return reply(400, { error: "bad request" });
      const u = await db.prepare("UPDATE users SET data = ?, rev = rev + 1, updated = ? WHERE slug = (SELECT slug FROM devices WHERE id = ?) AND rev = ?").bind(text, now, device, rev).run();
      if (!u.meta.changes) return reply(409, { error: "changed" });
      await db.prepare("UPDATE devices SET seen = ? WHERE id = ?").bind(now, device).run();
      return reply(200, { rev: rev + 1 });
    } catch (e) { console.error(e); return reply(500, { error: "server error" }); }
  }
};
