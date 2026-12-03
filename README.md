# AfhamXProxyExtension

Chrome & Brave proxy manager for [AfhamXProxies](https://afhamxproxies.xyz). Switch Residential, Mobile, and Datacenter IPs across 100+ locations directly from the browser.

## Features

- **Residential, Mobile & Datacenter Pools**: Route browser traffic through ISP residential IPs, mobile carriers, or datacenter subnets.
- **Country, US State & City Targeting**: Connect at the country level or select specific US states and cities.
- **Sticky Sessions & Rotation**: Pin an IP for 10m, 15m, or 30m, or rotate per request.
- **Privacy & Controls**: WebRTC leak protection, domain bypass list, auto-connect on startup, and 1-click proxy export (`host:port:user:pass`).

## Install

1. Download the latest zip from [Releases](https://github.com/AfhamDev/AfhamXProxyExtension/releases/latest) (or clone this repo).
2. Open `chrome://extensions` (or `brave://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the `AfhamXProxyExtension` folder.
4. Open the extension -> **Settings** -> paste your `afx_live_...` API key -> **Save**.
5. Under **Details -> Site access**, set it to **On all sites**.