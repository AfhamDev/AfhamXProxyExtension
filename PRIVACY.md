# Privacy Policy — AfhamXProxies Extension

**Effective Date:** December 3, 2026  
**Developer:** AfhamDev (`https://afhamxproxies.xyz`)

## Data Collection & Storage
- **No personal data collection, tracking, or analytics:** The `AfhamXProxies` extension does not collect, sell, or transmit browsing history, personal information, or telemetry to third-party analytics services.
- **Local configuration storage:** Your API key, selected pool (`resi`, `mobile`, `dc`), country/state/city preference, bypass domains, and session settings are stored locally in your browser via `chrome.storage.local` and never leave your device except as standard HTTP `Proxy-Authorization` credentials to your configured proxy gateway (`direct.afhamxproxies.xyz`).
- **IP & Country Verification:** When you connect or switch IPs, the extension queries public IP lookup services (`ipwho.is`, `ipinfo.io`, `api.ipify.org`, and `www.google.com/generate_204`) through your active proxy tunnel solely to display your current exit IP and country inside the extension popup.

## Chrome Extension Permissions Justification
- **`proxy`**: Required to configure Chrome/Brave's proxy rules (`chrome.proxy.settings`) when connecting, switching IPs, or disconnecting.
- **`storage`**: Required to persist your API key, selected pool, location, and preferences locally in `chrome.storage.local`.
- **`privacy`**: Required for the **WebRTC Leak Guard** setting (`chrome.privacy.network.webRTCIPHandlingPolicy`), which prevents WebRTC from exposing your real IP address while connected to a proxy.
- **`webRequest` & `webRequestAuthProvider`**: Required to supply your `Proxy-Authorization` credentials automatically to the proxy gateway when Chrome challenges (`407 Proxy Authentication Required`).
- **`host_permissions` (`<all_urls>`)**: Required by Chromium Manifest V3 for `chrome.webRequest.onAuthRequired` proxy authentication challenges across sites you visit while connected.
