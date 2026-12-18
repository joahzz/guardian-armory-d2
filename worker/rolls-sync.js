// Cloudflare Worker: keeps each player's saved rolls, keyed by their Bungie account.
// The site sends the player's Bungie sign-in token; the worker asks Bungie who it belongs to,
// so nobody can read or change another player's rolls.
// It also does the Bungie sign-in token exchange with the app's client secret (BUNGIE_SECRET,
// set as a Secret in the Cloudflare dashboard), so sign-in lasts ~90 days and the secret stays private.
const ORIGINS = ['https://joahzz.github.io'];
const MAX = 512 * 1024;

const cors = (o) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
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

const CID = '57641';
async function token(req, env, o) {
  if (!ORIGINS.includes(o)) return json(o, { error: 'origin' }, 403);
  if (!env.BUNGIE_SECRET) return json(o, { error: 'nosecret' }, 503);
  const d = await req.json().catch(() => ({}));
  const p = new URLSearchParams();
  if (d.code) { p.set('grant_type', 'authorization_code'); p.set('code', String(d.code)); }
  else if (d.refresh_token) { p.set('grant_type', 'refresh_token'); p.set('refresh_token', String(d.refresh_token)); }
  else return json(o, { error: 'bad request' }, 400);
  const r = await fetch('https://www.bungie.net/Platform/App/OAuth/Token/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: 'Basic ' + btoa(CID + ':' + env.BUNGIE_SECRET),
      'X-API-Key': env.D2KEY,
      Origin: ORIGINS[0],
    },
    body: p,
  });
  const j = await r.json().catch(() => ({ error: 'bungie' }));
  return json(o, j, r.status);
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(o) });
    const path = new URL(req.url).pathname;
    if (path === '/token' && req.method === 'POST') return token(req, env, o);
    if (path !== '/rolls') return json(o, { error: 'not found' }, 404);
    const id = await whoIs(req.headers.get('Authorization'), env);
    if (!id) return json(o, { error: 'sign in with Bungie first' }, 401);
    const key = 'u:' + id;
    if (req.method === 'GET') {
      const v = await env.KV.get(key);
      return json(o, v ? JSON.parse(v) : { rolls: [], del: {}, x: {} });
    }
    if (req.method === 'PUT') {
      const t = await req.text();
      if (t.length > MAX) return json(o, { error: 'too big' }, 413);
      let d;
      try { d = JSON.parse(t); } catch { return json(o, { error: 'bad json' }, 400); }
      if (!Array.isArray(d.rolls) || !d.del || typeof d.del !== 'object') return json(o, { error: 'bad data' }, 400);
      // x: loadouts, item tags and weekly checklist ticks
      const x = d.x && typeof d.x === 'object' && !Array.isArray(d.x) ? d.x : {};
      await env.KV.put(key, JSON.stringify({ rolls: d.rolls.slice(0, 2000), del: d.del, x }));
      return json(o, { ok: true });
    }
    return json(o, { error: 'method' }, 405);
  },
};
