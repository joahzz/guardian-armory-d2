// Your Bungie API key, from bungie.net -> Settings -> Developer -> your app.
// It is safe to put here: Bungie only accepts it from this site (the app's Origin Header).
window.D2_API_KEY = '96f40f886ebf4479b266a6179ec3696b';

// OAuth client secret (Confidential app). With it, sign-in lasts ~90 days instead of 1 hour.
window.D2_CLIENT_SECRET = '';

// Server that keeps saved rolls on each player's Bungie account (see worker/rolls-sync.js).
window.D2_SYNC_URL = 'https://guardian-armory-sync.guardian-armory.workers.dev';
