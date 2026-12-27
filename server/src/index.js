import { play, playTables } from "./play.js";
/* Server for the chess app: accounts by name, linked devices, saved progress, online games, and the AI coach.
   There are no passwords: whoever types a name opens that account. Keep nothing sensitive here. */
const SITE = "https://kilianrouge.github.io";
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
/* coach answers per day. Cloudflare's free allowance covers roughly 400 with this model */
const PER_PERSON = 80, PER_DAY = 380;
const MAX_USERS = 300, MAX_DEVICES = 20, MAX_DATA = 1500000;
const cors = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "content-type,x-device,x-rev", "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS", "Access-Control-Max-Age": "86400", Vary: "Origin" };
const reply = (status, body) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

let ready;
const tables = db => ready ||= db.batch([
  db.prepare("CREATE TABLE IF NOT EXISTS users (slug TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT, rev INTEGER NOT NULL DEFAULT 0, updated INTEGER)"),
  db.prepare("CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, slug TEXT NOT NULL, seen INTEGER)"),
  db.prepare("CREATE INDEX IF NOT EXISTS by_user ON devices (slug)"),
  db.prepare("CREATE TABLE IF NOT EXISTS usage (day INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who))"),
  ...playTables(db)
]).catch(e => { ready = null; throw e; });

/* "Kilian", " kilian " and "KILIAN" are the same account */
const clean = n => String(n || "").normalize("NFKC").replace(/\s+/g, " ").trim();
const slugOf = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* progress is stored and returned as text, without parsing it, to stay within the free plan's processor time */
async function account(db, device, ai, created = false) {
  const u = await db.prepare("SELECT u.name, u.slug, u.data, u.rev, (SELECT COUNT(*) FROM devices d2 WHERE d2.slug = u.slug) AS n FROM devices d JOIN users u ON u.slug = d.slug WHERE d.id = ?").bind(device).first();
  if (!u) return reply(200, { name: null, coach: ai });
  return reply(200, `{"coach":${ai},"name":${JSON.stringify(u.name)},"slug":${JSON.stringify(u.slug)},"rev":${u.rev},"devices":${u.n},"created":${created},"data":${u.data || "null"}}`);
}
/* The instructions live here, so this address can only be used to comment on chess. Keep them in step with coach.js. */
const RULES = r => `You are an experienced chess coach talking to one student rated about ${r}. You receive a dossier computed by Stockfish. It is complete and correct: trust it over your own reading of the board, and never state anything about attacks, defenders, threats, pins or results that is not in it.
How to explain:
- Give cause and effect with concrete squares: what a move attacks, protects or opens, and what happens next.
- Choose the ONE idea that decides the position. Do not list everything.
- Talk about general principles (development, castling) only if the dossier shows they matter right now.
- Address the student as "you". The dossier says which side they play. If it does not, "you" is the side to move.
- Name moves in English notation exactly as in the dossier.
- Short, plain sentences. No headings, lists, markdown, dashes or praise.`;
const ASK = {position:n=>`Explain this position in at most 90 words. First, the key fact on the board and why it matters. Then the best move for ${n} and what it achieves, following the engine line far enough to show the point. Then the most natural mistake to avoid, if the dossier gives one, and how it is punished.`,
 move:()=>`Comment on THE MOVE JUST PLAYED in at most 55 words. Say what was wrong or right with it, showing the concrete reply or line that proves it. If a better move is given, say what it would have achieved.`,
 game:()=>`In at most 100 words, tell the student what decided this game. Start with the turning point and its concrete reason. If two or more key moments share a cause, name that habit. End with one precise thing to check before each move next time. Do not mention accuracy figures.`,
 question:q=>`The student asks: "${q}". Answer that question directly in at most 90 words, in the language of the question, using the dossier. If the dossier cannot answer it, say so plainly.`};
const hash = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("");

async function coach(req, env, now) {
  if (!env.AI) return reply(503, { error: "off" });
  let b; try { b = await req.json(); } catch { return reply(400, { error: "bad request" }); }
  const facts = String(b.facts || ""), q = String(b.q || "").replace(/["`]/g, "'").slice(0, 300), rating = Math.max(100, Math.min(3000, Number(b.rating) || 800));
  if (!Object.hasOwn(ASK, b.kind) || !/^THE (POSITION|GAME)\n/.test(facts) || facts.length > 14000) return reply(400, { error: "bad request" });
  const day = Math.floor(now / 864e5), who = await hash(day + (req.headers.get("CF-Connecting-IP") || "?")), db = env.DB;
  const add = k => db.prepare("INSERT INTO usage (day, who, n) VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET n = n + 1 RETURNING n").bind(day, k);
  const [mine, all] = await db.batch([add(who), add("all"), db.prepare("DELETE FROM usage WHERE day < ?").bind(day - 1)]);
  if (mine.results[0].n > PER_PERSON || all.results[0].n > PER_DAY) return reply(429, { error: "daily limit" });
  const messages = [{ role: "system", content: RULES(rating) }, { role: "user", content: facts + "\n\nTASK\n" + ASK[b.kind](b.kind === "question" ? q : b.side === "Black" ? "Black" : "White") }];
  if (b.before && b.why) messages.push({ role: "assistant", content: String(b.before).slice(0, 2500) }, { role: "user", content: `Some statements do not match the dossier: ${String(b.why).slice(0, 600)}. Rewrite the whole answer without these errors, same length.` });
  let a; try { a = await env.AI.run(MODEL, { messages, temperature: .2, max_tokens: 600, chat_template_kwargs: { enable_thinking: false } }); }
  catch (e) { console.error(e); return reply(/neuron|limit|quota|4006/i.test(String(e)) ? 429 : 502, { error: "model" }); }
  const text = a?.choices?.[0]?.message?.content ?? a?.response ?? "";
  return text ? reply(200, { text: String(text) }) : reply(502, { error: "empty" });
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const path = new URL(req.url).pathname.replace(/\/+$/, ""), route = req.method + " " + path;
    try {
      if (!["GET /me", "POST /join", "POST /leave", "PUT /data", "POST /coach", "POST /match", "GET /game", "POST /move", "POST /act"].includes(route)) return reply(404, { error: "not found" });
      const device = req.headers.get("X-Device") || "", db = env.DB, now = Date.now();
      if (!/^[a-f0-9-]{32,40}$/.test(device)) return reply(400, { error: "bad device" });
      await tables(db);
      if (route === "POST /coach") return req.headers.get("Origin") === SITE ? await coach(req, env, now) : reply(403, { error: "origin" });
      if (/ \/(match|game|move|act)$/.test(route)) return req.headers.get("Origin") === SITE ? await play(route, req, db, device, reply) : reply(403, { error: "origin" });
      if (route === "GET /me") return await account(db, device, !!env.AI);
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
        return await account(db, device, !!env.AI, created);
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
