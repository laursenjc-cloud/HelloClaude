// Delt lager til cravings, favoritter og ugens aftensmad.
// GET /data -> { cravings:[], fav:[], next:[], plan:{w:"YYYY-MM-DD (mandag)", d:{man,ons,tor}} }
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
      return json(v || { cravings: [], fav: [], next: [], plan: { w: "", d: { man: "", ons: "", tor: "" } } });
    }
    if (req.method === "PUT") {
      let b; try { b = await req.json(); } catch { return json({ error: "ugyldig json" }, 400); }
      const cleanPlan = p => { const src = (p && p.d) || {}; const d = {}; for (const k of Object.keys(src).slice(0, 14)) if (/^[a-z]{3,8}$/.test(k)) d[k] = String(src[k] || "").slice(0, 60); for (const k of ["man", "ons", "tor"]) if (!(k in d)) d[k] = ""; return { w: String((p && p.w) || "").slice(0, 10), d }; };
      const clean = a => Array.isArray(a) ? a.slice(0, 200) : [];
      const out = { cravings: clean(b.cravings).map(c => ({ id: String(c.id).slice(0, 40), text: String(c.text).slice(0, 120), by: String(c.by || "").slice(0, 30), t: +c.t || 0 })), fav: clean(b.fav).map(String), next: clean(b.next).map(String), plan: cleanPlan(b.plan) };
      await env.KV.put("family", JSON.stringify(out));
      return json(out);
    }
    return json({ error: "metode ikke tilladt" }, 405);
  }
};
