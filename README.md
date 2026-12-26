# SHARDKEEP — Realms of the Fallen Sky

An original browser-based fantasy base-building strategy game. This release is intentionally capped at Town Hall 3.

## Run locally

Open `index.html` directly in a modern desktop browser, or serve this folder with any static web server, for example:

```bash
python -m http.server 5173
```

Then visit `http://localhost:5173`.

## Gameplay

- Place, inspect, upgrade, move and demolish structures on the island grid.
- Generate and spend Gold, Aether and Provisions.
- Advance from Town Hall 1 to Town Hall 3 (maximum).
- Train five original troop classes as they unlock.
- Scout enemy islands, deploy troops and earn loot from raid performance.
- Defenses retaliate against deployed troops; results report destruction and surviving units.
- Progress is stored in browser LocalStorage and periodically autosaved.

## Controls

- Click a structure on the island to inspect it.
- Use the Build tray to choose a structure, then click an empty island tile.
- Use the left rail or bottom navigation for Build, Army and Raid.
- During a raid, choose a troop at the bottom of the battlefield and click an island tile to deploy it.
- Press Escape to cancel placement or close a menu.

## Deployment

Static production deployment: https://shardkeep.vercel.app

The game uses a single static HTML file and does not require a backend or environment variables. Save data remains local to each browser.
