// Cloudflare Worker: keeps each player's saved rolls, keyed by their Bungie account.
// The site sends the player's Bungie sign-in token; the worker asks Bungie who it belongs to,
// so nobody can read or change another player's rolls.
const ORIGINS = ['https://joahzz.github.io'];
const MAX = 256 * 1024;

const cors = (o) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
});
const json = (o, body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(o), 'Content-Type': 'application/json' } });

async function whoIs(auth, env) {
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const r = await fetch('https://www.bungie.net/Platform/User/GetMembershipsForCurrentUser/', {
    headers: { Authorization: auth, 'X-API-Key': env.D2KEY, Origin: ORIGINS[0] },
  });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  return j?.ErrorCode === 1 ? j.Response?.bungieNetUser?.membershipId || null : null;
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(o) });
    if (new URL(req.url).pathname !== '/rolls') return json(o, { error: 'not found' }, 404);
    const id = await whoIs(req.headers.get('Authorization'), env);
    if (!id) return json(o, { error: 'sign in with Bungie first' }, 401);
    const key = 'u:' + id;
    if (req.method === 'GET') {
      const v = await env.KV.get(key);
      return json(o, v ? JSON.parse(v) : { rolls: [], del: {} });
    }
    if (req.method === 'PUT') {
      const t = await req.text();
      if (t.length > MAX) return json(o, { error: 'too big' }, 413);
      let d;
      try { d = JSON.parse(t); } catch { return json(o, { error: 'bad json' }, 400); }
      if (!Array.isArray(d.rolls) || typeof d.del !== 'object') return json(o, { error: 'bad data' }, 400);
      await env.KV.put(key, JSON.stringify({ rolls: d.rolls.slice(0, 2000), del: d.del }));
      return json(o, { ok: true });
    }
    return json(o, { error: 'method' }, 405);
  },
};
