/* Ardoise — sauvegarde partagée entre appareils (Cloudflare Worker + base D1).
   Une ligne par famille : code à 9 chiffres, sauvegarde du profil de l'enfant (JSON), numéro de version.
   GET  /f/<code>              → 200 {data, v} ou 404
   PUT  /f/<code>  {data, v}   → écrit si la version en ligne vaut encore v (0 = création) : 200 {v} sinon 409
   Pas de liste des familles, pas de suppression. Table : voir schema.sql. */
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400'};
const json = (o, s) => new Response(JSON.stringify(o), {status: s || 200, headers: {...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store'}});
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
    const m = /^\/f\/([0-9]{9})$/.exec(new URL(req.url).pathname);
    if (!m) return json({err: 'introuvable'}, 404);
    const code = m[1];
    if (req.method === 'GET') {
      const r = await env.DB.prepare('SELECT data, v FROM familles WHERE code = ?').bind(code).first();
      return r ? json({data: r.data, v: r.v}) : json({err: 'inconnu'}, 404);
    }
    if (req.method === 'PUT') {
      const t = await req.text();
      if (t.length > 200000) return json({err: 'trop gros'}, 413);
      let b; try { b = JSON.parse(t); } catch (e) { return json({err: 'json'}, 400); }
      if (typeof b.data !== 'string' || typeof b.v !== 'number') return json({err: 'format'}, 400);
      const now = Date.now();
      const res = b.v === 0
        ? await env.DB.prepare('INSERT OR IGNORE INTO familles (code, data, v, maj) VALUES (?, ?, 1, ?)').bind(code, b.data, now).run()
        : await env.DB.prepare('UPDATE familles SET data = ?, v = v + 1, maj = ? WHERE code = ? AND v = ?').bind(b.data, now, code, b.v).run();
      return res.meta.changes === 1 ? json({v: b.v + 1}) : json({err: 'conflit'}, 409);
    }
    return json({err: 'méthode'}, 405);
  }
};
