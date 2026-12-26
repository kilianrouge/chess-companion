/* Cloudflare Worker: lets the chess app talk to Albert, whose server does not accept calls from web pages.
   Secrets to set in Cloudflare: ALBERT_KEY (your Albert API key) and COACH_PASS (a passphrase you choose). */
const SITE = "https://kilianrouge.github.io";
const ALBERT = "https://albert.api.etalab.gouv.fr/v1/chat/completions";
const cors = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Allow-Methods": "POST,OPTIONS", "Access-Control-Max-Age": "86400", Vary: "Origin" };
const reply = (status, body) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
async function same(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), [x, y] = [await h(a), await h(b)];
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0;
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST" || !new URL(req.url).pathname.endsWith("/chat/completions")) return reply(404, { error: "not found" });
    const pass = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    if (!env.COACH_PASS || !(await same(pass, env.COACH_PASS))) return reply(401, { error: "wrong passphrase" });
    let b; try { b = await req.json(); } catch { return reply(400, { error: "bad request" }); }
    if (!Array.isArray(b.messages) || JSON.stringify(b.messages).length > 12000) return reply(400, { error: "bad request" });
    const r = await fetch(ALBERT, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.ALBERT_KEY },
      body: JSON.stringify({ model: String(b.model || "openweight-medium"), messages: b.messages, temperature: .3, max_tokens: 700 }) });
    // an Albert key problem must not look like a wrong passphrase
    return reply(r.status === 401 || r.status === 403 ? 502 : r.status, await r.text());
  }
};
