# Beacon Lab

A development fork of [Beacon](https://github.com/asachs01/beacon), maintained at
[chrisevans3d/beacon](https://github.com/chrisevans3d/beacon).

## Install alongside the original in Home Assistant

1. Back up the original Beacon add-on and the touchscreen browser profile.
2. In Settings → Apps/Add-ons → Store → ⋮ → Repositories, add
   `https://github.com/chrisevans3d/beacon`.
3. Refresh the store, select **Beacon Lab**, and install. Home Assistant builds
   the add-on locally from `beacon/`; no published GHCR image is required.
4. Start it, inspect its logs, and choose **Open Web UI**. Keep the original
   Beacon installed until the fork has been tested.
5. Configure and test the fork before changing the touchscreen kiosk URL.

Beacon Lab has its own `beacon_lab` slug, sidebar label, ingress route and
add-on data directory. Both instances use container port 3000 without a host
port conflict. Supported targets are amd64 and aarch64; 32-bit armv7 is not
advertised because the Node 24 build image does not support it.

The fork does not automatically install upstream voice files into Home
Assistant's shared configuration. Settings and browser-local data do not
migrate automatically. Both instances still access the same HA entities, so
calendar, task and service actions can affect real household data.

### Features in this fork

- **Night Sky (1.40.5)** upgrades existing Family Weather & Night Sky cards
  and their compact header counterpart into local astrophotography planning.
  Home Assistant supplies location and time zone. Gear settings allow manual
  coordinates, porch compass range and elevation limits. The initial porch
  view is west–NNW (270°–340°), above 25°, matching this household's request;
  adjust for actual obstructions. Use 0°–360° for an unobstructed whole sky.
- Night Sky considers 26 curated OpenNGC objects plus Jupiter, Saturn and Mars
  over the next 72 hours. It samples astronomical darkness (Sun below −18°)
  every 10 minutes, shows up to three suggestions per dark window with viewing
  windows, best time, direction/elevation, Moon illumination and separation,
  and cloud coverage. Unknown weather is labeled; known cloud cover over 70%
  is excluded from target windows. Require at least a 30-minute target window.
  Times use Home Assistant's time zone (device time zone for manual coordinates
  when HA configuration is unavailable). All calculations are local; no API key
  or location submission to an astronomy service is required. These are
  approximate suggestions, not seeing/transparency forecasts or a guarantee.
- The prior daytime forecast remains available as **Family Weather (three-day
  forecast)**. Existing widget IDs/layouts are retained during upgrade. Data
  attribution and licenses are in `THIRD_PARTY_NOTICES.md` and `LICENSES/`.

- **Weather & Night Sky — Header (before 1.40.5)**: add from the header region's **Add Card**
  picker for a shallow, right-aligned current-temperature and three-night sky
  strip. It shows average cloud percentages, missing/partial forecast labels,
  and freeze warnings. Resize the existing clock card to the left half of the
  header and drag this card into the right half. Existing dashboard placements
  are preserved. The full Family Weather & Night Sky card remains available in
  the main region/sidebar, including its hourly details.
- **Next 5 Days**: horizontal agenda card in the main dashboard region, starting
  on the selected dashboard date. Includes overnight and multi-day events;
  narrow cards scroll horizontally rather than stacking the days vertically.
- **Compact weather**: three-day highs/lows, short clothing tips, freeze flags,
  and night sky icons with average cloud percentages. Expand **Hourly cloud
  cover** for timestamped values; missing data and partial coverage are labeled.
  The former green average-clarity meter has been removed.
- **Grounded** in the sidebar: add, edit and restore per-child restrictions for
  iPad, PC gaming and Pouch time choosing, with distinct tablet/gamepad/TV icons.
  Set an optional local end time for automatic expiry, or restore manually.
  Add the **Grounded** card through the Advanced Dashboard card picker to show
  active restrictions. Existing parent PINs lock editing for two minutes per
  unlock; without a configured parent PIN, editing is available. This is a UI
  lock, not server authorization or actual device blocking. Add-on records are
  saved centrally, with other open displays refreshed every 15 seconds. Avoid
  simultaneous edits from multiple displays (the shared store has no locking).
- Display settings: optional scheduled screensaver, defaulting to midnight–7 AM
  in the device's local time. Touch to wake; idle timeout applies afterward.
- Appearance → Advanced Dashboard → Edit Dashboard → Add card:
  **Family Weather & Night Sky**, with three-day clothing advice, freezing
  temperature flags and hourly cloud outlooks for three nights. Availability
  depends on the HA weather provider. The 6 PM–6 AM planning window is not a
  calculation of astronomical darkness.

### Treasure Quest

Open **Treasure Quest** in the sidebar (under **More** on mobile) and use
**Choose participants** to enroll existing child profiles. The chart follows
Monday through Sunday. Tap a star to award or correct it, and use the week
arrows to view past charts. When you hand over a physical treasure, choose
**Claim Treasure** and confirm to spend 15 stars. Remaining stars carry forward.
An award correction is blocked if it would leave fewer earned stars than
the child has already spent.

Add **Treasure Quest** from the Advanced Dashboard card picker in the main or
sidebar region. Tap a child's row to open their chart. The page and card share
updates immediately on the same display. Other displays refresh within about
15 seconds. If a stale edit is rejected, review the refreshed balance before
retrying.

Treasure Quest uses the Beacon server's persistent data directory and works
over local HTTP. If a parent PIN is configured in Family settings, it locks
the editing controls for that display. This is a browser-side convenience
lock. The add-on's normal server access controls still apply. The feature
tracks physical rewards and has no connection to a Minecraft account or game.

#### Preview Treasure Quest locally

Run from the checkout root in PowerShell:

```powershell
npm.cmd ci
npm.cmd run build
$env:BEACON_DIST = (Resolve-Path ./dist).Path
$env:BEACON_DATA = Join-Path $PWD '.treasure-quest-preview'
$env:BEACON_PORT = '3100'
Get-Content server.js -Raw | node --input-type=commonjs
```

Open http://localhost:3100, add children in **Settings → Family**, and enroll
them on the Treasure Quest page. Keep the same data directory between restarts
to retain awards. A Vite-only preview has no Treasure Quest storage API.
Run the server-side ledger tests with `node --test scripts/treasure-quest.test.cjs`.

### Development and updates

Work in the existing checkout: `npm ci`, `npm test -- --maxWorkers=4`,
`npm run build`, and `npm run dev`. Source changes must also be mirrored into
`beacon/src/`; check with `bash scripts/check-beacon-sync.sh`.

For a new installable release, keep both config.yaml versions equal and bump
that version, push the changes to the repository's default branch, then refresh
Home Assistant's store and update Beacon Lab. Fork Actions must be enabled if
using the automated release workflow. Optional container publishing targets
`ghcr.io/chrisevans3d/beacon-lab`; installation does not depend on it.

---

## Upstream documentation



<p align="center">
  <img src="src/assets/beacon-logo-main.png" alt="Beacon" width="280" />
</p>

<h3 align="center">Your family's daily signal</h3>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fasachs01%2Fbeacon"><img src="https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg" alt="Add to Home Assistant" /></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <a href="https://github.com/asachs01/beacon/releases"><img src="https://img.shields.io/github/v/release/asachs01/beacon" alt="Version" /></a>
  <a href="https://github.com/asachs01/beacon/stargazers"><img src="https://img.shields.io/github/stars/asachs01/beacon" alt="Stars" /></a>
  <a href="https://github.com/sponsors/asachs01"><img src="https://img.shields.io/badge/sponsor-♥-ea4aaa.svg" alt="GitHub Sponsors" /></a>
  <a href="https://buymeacoffee.com/aaronsachs"><img src="https://img.shields.io/badge/buy%20me%20a%20coffee-☕-yellow.svg" alt="Buy Me A Coffee" /></a>
</p>

<p align="center">
  Beacon is a free, open-source family command center for wall-mounted displays. It runs as a Home Assistant add-on or standalone — turn any tablet or spare screen into a beautiful family dashboard with no subscription fees and no cloud dependency.
</p>

<p align="center">
  <img src="src/assets/beacon-mockup-dark-light.png" alt="Beacon screenshot showing dark and light themes" width="720" />
</p>

---

## Skylight alternative — without the subscription

Skylight is a polished wall calendar that charges for hardware **and** locks meal planning, photos, and other family features behind Calendar Plus (~$79/year). Beacon is the self-hosted answer: run it as a Home Assistant add-on (or standalone), keep data on your network, and use any tablet you already own.

→ [Getting started](https://beacon-family-docs.netlify.app/docs/getting-started/welcome/) · [Beacon vs Skylight](https://beacon-family-docs.netlify.app/docs/getting-started/skylight-alternative/) · Install with the Home Assistant badge above

## Features

- **Weekly Calendar** -- Beautiful week view with color-coded family members; supports HA calendar entities and a built-in local calendar
- **Grocery & Shopping Lists** -- AnyList, Home Assistant Shopping List, and local list support
- **Task / Todo Lists** -- Home Assistant todo entities and local task lists with dashboard integration
- **Chore Tracking** -- Assign chores, track streaks, and celebrate completions with a family leaderboard
- **Music Controls** -- Control Music Assistant, Home Assistant media players, and browse playlists from the display
- **Photo Slideshow** -- Display family photos between interactions
- **Timer / Countdown** -- On-screen timer for cooking, homework, and more
- **Screen Saver** -- Automatic screen saver with clock overlay
- **Weather** -- Real-time weather from your Home Assistant weather entity
- **8+ Themes** -- Skylight, Midnight, Midnight Light, Nord, Dracula, Monokai, Rose, Forest, and dark mode (automatic or manual)
- **Family Management** -- Per-member colors, calendar filtering, and PIN-based profiles
- **Meal Planning** -- Meal plan bar with weekly dinner overview
- **Standalone Mode** -- Works without Home Assistant using local calendars, lists, and tasks

## Installation

### Home Assistant Add-on (Recommended)

The fastest way to get started is the one-click button:

[![Add to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fasachs01%2Fbeacon)

Or install manually:

1. In Home Assistant, go to **Settings > Add-ons > Add-on Store**
2. Click the overflow menu (**...**) and select **Repositories**
3. Add: `https://github.com/asachs01/beacon`
4. Find **Beacon** in the store and click **Install**
5. Start the add-on and click **Open Web UI**

> **Tip:** For the best experience on a wall-mounted tablet, enable **Show in sidebar** in the add-on's Info tab so Beacon is one tap away.

### Standalone / Development

```bash
git clone https://github.com/asachs01/beacon.git
cd beacon
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Beacon works fully without Home Assistant — calendars, lists, and tasks are stored locally in the browser.

## Configuration

Beacon is configured through the Home Assistant add-on options panel:

| Option | Default | Description |
|--------|---------|-------------|
| `weather_entity` | `weather.home` | Home Assistant weather entity ID |

Additional settings (themes, family members, chores, calendar sources, list providers) are configured through the Beacon UI itself.

## Why Beacon?

- **Free & open source** — no subscriptions, no cloud accounts, no vendor lock-in
- **Private by design** — all data stays on your network; nothing phones home
- **Home Assistant native** — deep integration with calendars, media players, lists, weather, and more
- **Works standalone** — built-in local calendar, task lists, and shopping lists work without HA
- **Fully themeable** — 8+ themes with automatic dark mode
- **Voice & LLM ready** — MCP server, voice API, and HA custom sentences for hands-free control

## Built With

- [React 19](https://react.dev/) -- UI framework
- [TypeScript](https://www.typescriptlang.org/) -- Type safety
- [Vite](https://vitejs.dev/) -- Build tool
- [Home Assistant](https://www.home-assistant.io/) -- Smart home platform
- [Capacitor](https://capacitorjs.com/) -- Native iOS/Android builds
- [Lucide](https://lucide.dev/) -- Icons
- [date-fns](https://date-fns.org/) -- Date utilities

## Documentation

- [Getting Started Guide](docs/getting-started.md) -- full walkthrough with screenshots
- [AI and Voice Control](docs/ai-integration.md) -- voice API, MCP server for LLM agents, HA Assist custom sentences
- [Contributing Guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [License](LICENSE)

## Contributing

Contributions are welcome! Please read the [Contributing Guide](CONTRIBUTING.md) before submitting a pull request.

## Support Beacon

Beacon is free and always will be. If it's useful to your family, consider supporting development:

<p>
  <a href="https://github.com/sponsors/asachs01"><img src="https://img.shields.io/badge/GitHub_Sponsors-♥_Sponsor-ea4aaa?style=for-the-badge&logo=github" alt="GitHub Sponsors" /></a>
  <a href="https://buymeacoffee.com/aaronsachs"><img src="https://img.shields.io/badge/Buy_Me_A_Coffee-☕_Support-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me A Coffee" /></a>
</p>

## License

Beacon is [MIT licensed](LICENSE). Copyright 2026 Aaron Sachs.
