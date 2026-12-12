// Delt lager til cravings, favoritter og næste uge.
// GET /data -> { cravings:[], fav:[], next:[] }
// PUT /data  (body = samme form) gemmer alt. Kun fra familiens app.
const ORIGIN = "https://laursenjc-cloud.github.io";
const cors = { "access-control-allow-origin": ORIGIN, "access-control-allow-methods": "GET,PUT,OPTIONS", "access-control-allow-headers": "content-type", "vary": "origin" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "content-type": "application/json" } });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname !== "/data") return json({ error: "ikke fundet" }, 404);
    if (req.method === "GET") {
      const v = await env.KV.get("family", "json");
      return json(v || { cravings: [], fav: [], next: [] });
    }
    if (req.method === "PUT") {
      let b; try { b = await req.json(); } catch { return json({ error: "ugyldig json" }, 400); }
      const clean = a => Array.isArray(a) ? a.slice(0, 200) : [];
      const out = { cravings: clean(b.cravings).map(c => ({ id: String(c.id).slice(0, 40), text: String(c.text).slice(0, 120), by: String(c.by || "").slice(0, 30), t: +c.t || 0 })), fav: clean(b.fav).map(String), next: clean(b.next).map(String) };
      await env.KV.put("family", JSON.stringify(out));
      return json(out);
    }
    return json({ error: "metode ikke tilladt" }, 405);
  }
};
