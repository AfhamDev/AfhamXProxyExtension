# AfhamXProxyExtension

Official Chrome & Brave Manifest V3 proxy switcher extension for **AfhamXProxies** (`https://afhamxproxies.xyz`).

---

## Features

- **3D Interactive Dotted Globe** — Monochrome Proton-inspired Earth globe with drag-to-rotate, live country targeting, orbital switching sweep, and circular country flag badges.
- **Residential, Mobile & Datacenter Pools** — Switch cleanly between Residential, Mobile, and Datacenter with strict pool & geo isolation.
- **109+ Countries with Local SVG Flags** — Crisp bundled country flags plus live Datacenter availability syncing from the gateway (`/__afx/pools`).
- **US State & Major City Drill-Down** — Click `›` on supported countries (`US`, `GB`, `CA`, `DE`, `IN`, `AU`, `FR`, `NL`, `JP`) to target specific states (`-state-california`) or cities (`-city-london`).
- **Smart Fallback & Unavailable Prompt** — Automatically switches to Datacenter if a country has no active Residential/Mobile node (with an inline notice), or suggests an active alternative country.
- **Built-In Privacy & Session Controls** — WebRTC IP leak guard (`disable_non_proxied_udp`), custom bypass domains, Sticky IP vs. Auto-Rotate modes, configurable Hold TTL (`10m` / `15m` / `30m`), Auto-Connect on startup, and 1-click Copy Proxy (`host:port:user:pass`).

---

## Installation (Developer Mode)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/AfhamDev/AfhamXProxyExtension.git
   ```
2. Open `chrome://extensions` (or `brave://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the `AfhamXProxyExtension` folder.
4. Click the **AfhamXProxies** extension icon → open **Settings** (gear icon) → paste your `afx_live_...` API key → click **Save**.
5. Verify **Details → Site access** is set to **On all sites** (required for proxy authentication via `webRequestAuthProvider`).

---

## Chrome Web Store Privacy & Permissions

See [PRIVACY.md](./PRIVACY.md) for the full privacy policy and Chrome Web Store permission justifications.
