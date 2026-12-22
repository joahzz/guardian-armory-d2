# Guardian Armory

A personal Destiny 2 site: weapons and perks, saved rolls, the weekly PvE and PvP rotation, your Guardian, triumphs, exotic collection, and a vault where you can move and equip gear.

Live at https://joahzz.github.io/guardian-armory-d2/

## Setup

1. **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root.
2. **Daily data update:** Settings → Secrets and variables → Actions → New secret `D2KEY` = your Bungie API key. The "Update data" action then refreshes the weapons, PvE/PvP rotation and seal/collection lists every day.
3. **Bungie app** (bungie.net → Settings → Developer → your app):
   - OAuth Client Type: **Confidential** (the client secret lives only in the Cloudflare Worker, never in this repo)
   - Redirect URL: `https://joahzz.github.io/guardian-armory-d2/`
   - Scope: **Read your Destiny 2 information** and **Move or equip Destiny gear**
   - Origin Header: `https://joahzz.github.io`
4. Put your API key in `config.js` (Bungie only accepts it from this site, because of the Origin Header).
5. Open the site → Sign in with Bungie. Everyone who visits signs in with their own account; nothing personal is stored in this repo.

Fan-made, not affiliated with Bungie.
