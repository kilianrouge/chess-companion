/* Online games. Two people who look for an opponent at the same time are paired. Neither learns anything about the other:
   no name, rating or device is ever sent, because on this site a name is enough to open an account.
   The server keeps the clocks and checks every move. */
import { Chess } from "./chess.js";
const BASE = 6e5, WAIT = 12e3, AWAY = 6e4, HOLD = 18, MAX_ROWS = 200;
export const playTables = db => [
  db.prepare("CREATE TABLE IF NOT EXISTS online (id TEXT PRIMARY KEY, w TEXT, b TEXT, st INTEGER NOT NULL, v INTEGER NOT NULL DEFAULT 0, n INTEGER NOT NULL DEFAULT 0, moves TEXT NOT NULL DEFAULT '', fen TEXT NOT NULL, seen TEXT NOT NULL DEFAULT '', wt INTEGER NOT NULL, bt INTEGER NOT NULL, at INTEGER NOT NULL, made INTEGER NOT NULL, ws INTEGER NOT NULL DEFAULT 0, bs INTEGER NOT NULL DEFAULT 0, draw TEXT, res TEXT, why TEXT)"),
  db.prepare("CREATE INDEX IF NOT EXISTS online_w ON online (w, st)"),
  db.prepare("CREATE INDEX IF NOT EXISTS online_b ON online (b, st)"),
  db.prepare("CREATE INDEX IF NOT EXISTS online_st ON online (st, made)")
];
const START = new Chess().fen(), key = fen => fen.split(" ").slice(0, 4).join(" ");
const sideOf = (g, me) => g.w === me ? "w" : g.b === me ? "b" : null;
/* what one player may see */
function view(g, side, now) {
  if (g.st === 0) return { st: 0, id: g.id };
  const turn = g.n % 2 ? "b" : "w", used = g.st === 1 ? now - g.at : 0, o = side === "w" ? "b" : "w";
  return { st: g.st, id: g.id, side, v: g.v, n: g.n, moves: g.moves, w: Math.max(0, g.wt - (turn === "w" ? used : 0)), b: Math.max(0, g.bt - (turn === "b" ? used : 0)),
    draw: g.draw ? (g.draw === side ? "me" : "opp") : null, away: g.st === 1 && now - g[o + "s"] > AWAY, res: g.res, why: g.why };
}
const load = (db, id) => db.prepare("SELECT * FROM online WHERE id = ?").bind(id).first();
const finish = (db, g, res, why, now) => db.prepare("UPDATE online SET st = 2, res = ?, why = ?, draw = NULL, at = ?, v = v + 1 WHERE id = ? AND st = 1 AND v = ?").bind(res, why, now, g.id, g.v).run();
/* ends the game if the player to move has run out of time */
async function flag(db, g, now) {
  if (g.st !== 1) return g;
  const t = g.n % 2 ? "b" : "w";
  if (g[t + "t"] - (now - g.at) > 0) return g;
  await finish(db, g, t === "w" ? "0-1" : "1-0", "time", now);
  return load(db, g.id);
}
async function match(db, me, now) {
  const mine = "st < 2 AND (w = ?1 OR b = ?1)", id = crypto.randomUUID(), white = Math.random() < .5;
  /* one transaction: join someone who was waiting first, otherwise wait. Only an older request can be joined, so two people never join each other twice */
  await db.batch([
    db.prepare("DELETE FROM online WHERE (st = 0 AND MAX(ws, bs) < ?1) OR (st = 1 AND at < ?2) OR (st = 2 AND at < ?3)").bind(now - WAIT, now - 2 * BASE - 6e4, now - 864e5),
    db.prepare(`UPDATE online SET w = COALESCE(w, ?1), b = COALESCE(b, ?1), st = 1, v = 1, at = ?2, ws = ?2, bs = ?2
      WHERE id = (SELECT id FROM online WHERE st = 0 AND COALESCE(w, b) <> ?1 AND made < COALESCE((SELECT made FROM online WHERE st = 0 AND (w = ?1 OR b = ?1)), ?2 + 1) ORDER BY made LIMIT 1)
      AND NOT EXISTS (SELECT 1 FROM online WHERE st = 1 AND (w = ?1 OR b = ?1))`).bind(me, now),
    db.prepare("DELETE FROM online WHERE st = 0 AND (w = ?1 OR b = ?1) AND EXISTS (SELECT 1 FROM online WHERE st = 1 AND (w = ?1 OR b = ?1))").bind(me),
    db.prepare(`INSERT INTO online (id, w, b, st, fen, wt, bt, at, made) SELECT ?2, ?3, ?4, 0, ?5, ?6, ?6, ?7, ?8 WHERE NOT EXISTS (SELECT 1 FROM online WHERE ${mine}) AND (SELECT COUNT(*) FROM online WHERE st < 2) < ${MAX_ROWS}`)
      .bind(me, id, white ? me : null, white ? null : me, START, BASE, now, now + Math.random()), // the fraction settles ties
    db.prepare("UPDATE online SET ws = ?2, bs = ?2 WHERE st = 0 AND (w = ?1 OR b = ?1)").bind(me, now)
  ]);
  const g = await db.prepare(`SELECT * FROM online WHERE ${mine} ORDER BY st DESC LIMIT 1`).bind(me).first();
  return g ? view(g, sideOf(g, me), now) : null;
}
async function move(db, g, side, b, now) {
  if (g.st !== 1 || g.n !== b.n || (g.n % 2 ? "b" : "w") !== side) return g;
  const c = new Chess(g.fen); let m;
  try { m = c.move(String(b.san || "").slice(0, 10)); } catch { return null; }
  const fen = c.fen(), k = key(fen), before = g.seen ? g.seen.split("|") : [key(START)], again = before.filter(x => x === k).length;
  const end = c.isCheckmate() ? [side === "w" ? "1-0" : "0-1", "checkmate"] : c.isStalemate() ? ["½-½", "stalemate"] : c.isInsufficientMaterial() ? ["½-½", "not enough material"] : +fen.split(" ")[4] >= 100 ? ["½-½", "50 moves without progress"] : again >= 2 ? ["½-½", "the position repeated three times"] : null;
  const irreversible = m.captured || m.piece === "p", seen = (irreversible ? [k] : [...before, k]).join("|"), left = g[side + "t"] - (now - g.at);
  /* a move declines the opponent's draw offer, but keeps one's own */
  await db.prepare(`UPDATE online SET ${side}t = ?, ${side}s = ?, moves = ?, n = n + 1, fen = ?, seen = ?, at = ?, v = v + 1, draw = CASE WHEN draw = ? THEN draw END, st = ?, res = ?, why = ? WHERE id = ? AND st = 1 AND n = ?`)
    .bind(Math.max(1, left), now, g.moves ? g.moves + " " + m.san : m.san, fen, seen, now, side, end ? 2 : 1, end ? end[0] : null, end ? end[1] : null, g.id, g.n).run();
  return load(db, g.id);
}
async function act(db, g, side, what, now) {
  const o = side === "w" ? "b" : "w", win = s => s === "w" ? "1-0" : "0-1";
  if (g.st === 0) { if (what === "cancel") await db.prepare("DELETE FROM online WHERE id = ? AND st = 0").bind(g.id).run(); return load(db, g.id); }
  if (g.st !== 1) return g;
  if (what === "resign") await db.prepare("UPDATE online SET st = 2, res = ?, why = 'resignation', draw = NULL, at = ?, v = v + 1 WHERE id = ? AND st = 1").bind(win(o), now, g.id).run();
  else if (what === "draw" && g.draw === o) await finish(db, g, "½-½", "agreement", now);
  else if (what === "draw" && !g.draw) await db.prepare("UPDATE online SET draw = ?, v = v + 1 WHERE id = ? AND st = 1 AND draw IS NULL").bind(side, g.id).run();
  else if (what === "nodraw" && g.draw === o) await db.prepare("UPDATE online SET draw = NULL, v = v + 1 WHERE id = ? AND st = 1 AND draw = ?").bind(g.id, o).run();
  else if (what === "claim" && now - g[o + "s"] > AWAY) await finish(db, g, win(side), "the opponent left", now);
  return load(db, g.id);
}
/* POST /match · GET /game?id=&v= (answers when something changes, or after about 18 seconds) · POST /move {id,n,san} · POST /act {id,do} */
export async function play(route, req, db, me, reply) {
  let now = Date.now();
  if (route === "POST /match") { const g = await match(db, me, now); return g ? reply(200, g) : reply(507, { error: "full" }); }
  let b = {}; const q = new URL(req.url).searchParams;
  if (route !== "GET /game") { try { b = await req.json(); } catch { return reply(400, { error: "bad request" }); } }
  let g = await load(db, String(b.id || q.get("id") || "").slice(0, 40)); const side = g && sideOf(g, me);
  if (!side) return reply(404, { error: "no game" });
  g = await flag(db, g, now);
  if (route === "POST /move") { g = await move(db, g, side, b, now); return g ? reply(200, view(g, side, now)) : reply(400, { error: "illegal move" }); }
  if (route === "POST /act") { g = await act(db, g, side, b.do, now); return reply(200, g ? view(g, side, now) : { st: -1 }); }
  if (g.st === 1) await db.prepare(`UPDATE online SET ${side}s = ? WHERE id = ?`).bind(now, g.id).run();
  const v = Number(q.get("v") ?? -1), was = view(g, side, now).away;
  for (let i = 0; i < HOLD && g && g.st === 1 && g.v === v; i++) {
    await new Promise(r => setTimeout(r, 1000)); now = Date.now(); g = await load(db, g.id); if (g) g = await flag(db, g, now);
    if (g && view(g, side, now).away !== was) break;
  }
  return g ? reply(200, view(g, side, Date.now())) : reply(404, { error: "no game" });
}
