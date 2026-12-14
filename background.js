const DEFAULT_DC_COUNTRIES = ["rand", "us", "hk", "de", "sg", "cn", "gb", "nl", "fi", "ru", "ae", "ca"];

let livePoolCountries = {
  resi: [],
  mobile: [],
  dc: [...DEFAULT_DC_COUNTRIES]
};

const DEFAULT_CONFIG = {
  connected: false,
  host: "direct.afhamxproxies.xyz",
  activeHost: "direct.afhamxproxies.xyz",
  activePort: 14700,
  apiKey: "",
  pool: "resi",
  country: "rand",
  mode: "sticky",
  hold: "30m",
  state: "",
  city: "",
  bypassList: "",
  webrtcBlock: true,
  autoConnect: false,
  sessionId: "",
  avoidIp: "",
  recentIps: [],
  rotateRetry: 0,
  stateSeq: 0,
  currentIp: "",
  currentCountry: "",
  currentCity: "",
  currentLat: null,
  currentLon: null,
  currentLatencyMs: 0,
  probing: false,
  switching: false,
  probeStartedAt: 0,
  unavailableCountry: "",
  suggestedCountry: "",
  lastError: ""
};

let memState = { ...DEFAULT_CONFIG };
let authLoaded = false;
let probeSeq = 0;

function randomHex(len = 8) {
  const b = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("").slice(0, len);
}

function nextRotationPort(cur) {
  const n = parseInt(cur || 14700, 10);
  if (Number.isNaN(n) || n < 14700 || n > 14799) {
    return 14700 + Math.floor(Math.random() * 100);
  }
  return 14700 + ((n - 14700 + 13) % 100);
}

function sanitizeCountry(pool, country) {
  const cc = String(country || "rand").trim().toLowerCase();
  if (!cc || cc === "rand") return "rand";
  if (pool === "dc" && livePoolCountries.dc.length > 0 && !livePoolCountries.dc.includes(cc)) {
    return "rand";
  }
  return /^[a-z]{2}$/.test(cc) ? cc : "rand";
}

function pickSuggestedCountry(pool, failedCountry) {
  const failed = String(failedCountry || "").toLowerCase();
  const live = (livePoolCountries[pool] || []).filter((c) => c !== "rand" && c !== failed);
  if (live.length > 0) return live[0];
  const fallback = pool === "mobile" ? ["in", "us", "de", "gb"] : ["us", "de", "gb", "in"];
  return fallback.find((c) => c !== failed) || (failed === "us" ? "de" : "us");
}

function buildProxyUsername(cfg) {
  const pool = (cfg.pool || "resi").toLowerCase();
  const country = sanitizeCountry(pool, cfg.country);
  let user = `customer-${pool}-country-${country}`;
  const st = String(cfg.state || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  const ct = String(cfg.city || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (st) user += `-state-${st}`;
  if (ct) user += `-city-${ct}`;
  if (cfg.mode === "rotate") {
    user += "-rotate";
  } else {
    const sid = String(cfg.sessionId || randomHex(8)).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || randomHex(8);
    user += `-sessid_${sid}-hold${cfg.hold || "30m"}`;
    const avoidList = [];
    if (cfg.avoidIp && /^\d+\.\d+\.\d+\.\d+$/.test(cfg.avoidIp)) {
      avoidList.push(cfg.avoidIp);
    }
    if (Array.isArray(cfg.recentIps)) {
      for (const ip of cfg.recentIps) {
        if (/^\d+\.\d+\.\d+\.\d+$/.test(ip) && !avoidList.includes(ip)) {
          avoidList.push(ip);
        }
      }
    }
    if (avoidList.length > 0) {
      user += `-avoidips_${avoidList.slice(0, 5).map((ip) => ip.replace(/\./g, "_")).join(",")}`;
    }
  }
  return user;
}

async function loadState() {
  const stored = await chrome.storage.local.get(DEFAULT_CONFIG);
  memState = { ...DEFAULT_CONFIG, ...stored };
  if (!memState.sessionId) memState.sessionId = randomHex(8);
  if (!Array.isArray(memState.recentIps)) memState.recentIps = [];
  if (!memState.activePort || memState.activePort < 14700 || memState.activePort > 14799) {
    memState.activePort = 14700 + Math.floor(Math.random() * 100);
  }
  memState.country = sanitizeCountry(memState.pool, memState.country);
  if ((memState.probing || memState.switching) && (!memState.probeStartedAt || Date.now() - memState.probeStartedAt > 16000)) {
    memState.probing = false;
    memState.switching = false;
    memState.probeStartedAt = 0;
  }
  authLoaded = true;
  return memState;
}

async function saveState(patch) {
  if (!authLoaded) await loadState();
  memState = { ...memState, ...patch, stateSeq: (memState.stateSeq || 0) + 1 };
  await chrome.storage.local.set(memState);
  if (!memState.connected) {
    chrome.action.setBadgeText({ text: "" });
  } else if (memState.switching) {
    chrome.action.setBadgeText({ text: "..." });
    chrome.action.setBadgeBackgroundColor({ color: "#3f3f46" });
  } else {
    const cc = (memState.currentCountry || memState.country || "ON").toUpperCase();
    chrome.action.setBadgeText({ text: cc === "RAND" ? "ON" : cc.slice(0, 3) });
    chrome.action.setBadgeBackgroundColor({ color: "#18181b" });
  }
  return memState;
}

function applyWebRtc(connected, block) {
  try {
    if (chrome?.privacy?.network?.webRTCIPHandlingPolicy) {
      chrome.privacy.network.webRTCIPHandlingPolicy.set(
        { value: connected && block ? "disable_non_proxied_udp" : "default" },
        () => {}
      );
    }
  } catch (_) {}
}

function setProxyConfig(host, port, customBypass) {
  const targetHost = host || "direct.afhamxproxies.xyz";
  const extra = String(customBypass || "").split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
  const bypassList = Array.from(new Set(["localhost", "127.0.0.1", "::1", "direct.afhamxproxies.xyz", targetHost, ...extra]));
  return new Promise((resolve) => {
    chrome.proxy.settings.set({
      value: {
        mode: "fixed_servers",
        rules: {
          singleProxy: { scheme: "http", host: targetHost, port: parseInt(port || 14700, 10) },
          bypassList
        }
      },
      scope: "regular"
    }, () => resolve());
  });
}

function clearProxySettings() {
  return new Promise((resolve) => {
    chrome.proxy.settings.set({ value: { mode: "system" }, scope: "regular" }, () => resolve());
  });
}

async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { cache: "no-store", signal: ctrl.signal });
    return r.ok ? await r.json() : null;
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function refreshLivePools(host) {
  const targetHost = (host || memState.host || "direct.afhamxproxies.xyz").trim();
  if (!targetHost) return livePoolCountries;
  const data = await fetchJson(`http://${targetHost}:14700/__afx/pools?_=${Date.now()}`, 1800);
  if (data) {
    for (const k of ["dc", "resi", "mobile"]) {
      if (Array.isArray(data[k]) && data[k].length > 0) {
        livePoolCountries[k] = data[k].map((c) => String(c).toLowerCase());
      }
    }
  }
  return livePoolCountries;
}

async function probeAndUpdateIp(expectedSid, expectedCountry, seq) {
  const failsafe = setTimeout(() => {
    if (seq !== probeSeq || !memState.connected || memState.sessionId !== expectedSid) return;
    if (memState.probing || memState.switching) {
      saveState({ probing: false, switching: false, probeStartedAt: 0, currentIp: memState.currentIp || "Active" });
    }
  }, 14000);

  const t0 = Date.now();
  const tryIpWho = async () => {
    const d = await fetchJson(`https://ipwho.is/?_=${Date.now()}`, 2800);
    if (d && d.ip && d.country_code) {
      return {
        ip: d.ip,
        cc: String(d.country_code).toUpperCase(),
        city: d.city ? String(d.city) : "",
        lat: typeof d.latitude === "number" ? d.latitude : null,
        lon: typeof d.longitude === "number" ? d.longitude : null,
        latencyMs: Math.max(1, Date.now() - t0)
      };
    }
    throw new Error("ipwho empty");
  };
  const tryCountryIs = async () => {
    const d = await fetchJson(`https://api.country.is/?_=${Date.now()}`, 2800);
    if (d && d.ip && d.country) {
      return { ip: d.ip, cc: String(d.country).toUpperCase(), city: "", lat: null, lon: null, latencyMs: Math.max(1, Date.now() - t0) };
    }
    throw new Error("country.is empty");
  };
  const tryIpInfo = async () => {
    const d = await fetchJson(`https://ipinfo.io/json?_=${Date.now()}`, 2800);
    if (d && d.ip && d.country) {
      let lat = null, lon = null;
      if (d.loc && String(d.loc).includes(",")) {
        const [a, b] = String(d.loc).split(",").map(parseFloat);
        if (!Number.isNaN(a) && !Number.isNaN(b)) { lat = a; lon = b; }
      }
      return { ip: d.ip, cc: String(d.country).toUpperCase(), city: d.city ? String(d.city) : "", lat, lon, latencyMs: Math.max(1, Date.now() - t0) };
    }
    throw new Error("ipinfo empty");
  };

  let res = null;
  for (const fn of [tryIpWho, tryCountryIs, tryIpInfo]) {
    try {
      res = await fn();
      if (res && res.ip) break;
    } catch (_) {}
    if (seq !== probeSeq || !memState.connected || memState.sessionId !== expectedSid) {
      clearTimeout(failsafe);
      return;
    }
  }

  clearTimeout(failsafe);
  if (seq !== probeSeq || !memState.connected || memState.sessionId !== expectedSid) return;

  const wantCc = expectedCountry && expectedCountry !== "rand" ? expectedCountry.toUpperCase() : "";
  if (res && res.ip) {
    if (wantCc && res.cc && res.cc !== wantCc) {
      if ((memState.rotateRetry || 0) < 2) {
        handleConnect({ sessionId: randomHex(8), avoidIp: res.ip, rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
        return;
      }
      await clearProxySettings();
      applyWebRtc(false, false);
      await saveState({
        connected: false,
        probing: false,
        switching: false,
        probeStartedAt: 0,
        currentIp: "",
        currentCountry: "",
        currentCity: "",
        currentLat: null,
        currentLon: null,
        currentLatencyMs: 0,
        unavailableCountry: wantCc,
        suggestedCountry: pickSuggestedCountry(memState.pool, expectedCountry),
        lastError: `${wantCc} unavailable (got ${res.cc})`
      });
      return;
    }

    const recent = Array.isArray(memState.recentIps) ? memState.recentIps : [];
    const hitDuplicate = memState.switching && (res.ip === memState.avoidIp || recent.includes(res.ip));
    if (hitDuplicate && (memState.rotateRetry || 0) < 2) {
      handleConnect({ sessionId: randomHex(8), avoidIp: res.ip, rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
      return;
    }

    const nextRecent = [res.ip, ...recent.filter((x) => x !== res.ip)].slice(0, 5);
    await saveState({
      probing: false,
      switching: false,
      probeStartedAt: 0,
      recentIps: nextRecent,
      currentIp: res.ip,
      currentCountry: res.cc || "",
      currentCity: res.city || "",
      currentLat: res.lat,
      currentLon: res.lon,
      currentLatencyMs: res.latencyMs || 0,
      unavailableCountry: "",
      suggestedCountry: "",
      lastError: ""
    });
    return;
  }

  await clearProxySettings();
  applyWebRtc(false, false);
  await saveState({
    connected: false,
    probing: false,
    switching: false,
    probeStartedAt: 0,
    currentIp: "",
    currentCountry: "",
    currentCity: "",
    currentLat: null,
    currentLon: null,
    currentLatencyMs: 0,
    unavailableCountry: wantCc,
    suggestedCountry: wantCc ? pickSuggestedCountry(memState.pool, expectedCountry) : "",
    lastError: wantCc ? `${wantCc} unavailable` : "No active node"
  });
}

async function handleConnect(overrides = {}, isSwitch = false) {
  const cur = await loadState();
  const apiKey = String(overrides.apiKey ?? cur.apiKey ?? "").trim();
  if (!apiKey) {
    await clearProxySettings();
    applyWebRtc(false, false);
    return saveState({ ...overrides, apiKey: "", connected: false, probing: false, switching: false, probeStartedAt: 0, currentIp: "", currentCountry: "", lastError: "API key required" });
  }

  const pool = (overrides.pool || cur.pool || "resi").toLowerCase();
  const country = sanitizeCountry(pool, overrides.country ?? cur.country);
  const countryChanged = country !== cur.country;
  const state = pool === "dc" ? "" : (overrides.state !== undefined ? overrides.state : (countryChanged ? "" : (cur.state || "")));
  const city = pool === "dc" ? "" : (overrides.city !== undefined ? overrides.city : (countryChanged ? "" : (cur.city || "")));
  const changed = Boolean(isSwitch) || pool !== cur.pool || countryChanged || state !== (cur.state || "") || city !== (cur.city || "") || !cur.connected;
  const nextPort = nextRotationPort(cur.activePort);
  const seq = ++probeSeq;
  const nextSid = overrides.sessionId || (changed ? randomHex(8) : (cur.sessionId || randomHex(8)));

  const next = {
    ...cur,
    ...overrides,
    pool,
    country,
    state,
    city,
    activeHost: overrides.host || cur.host || "direct.afhamxproxies.xyz",
    activePort: nextPort,
    sessionId: nextSid,
    connected: true,
    probing: true,
    switching: Boolean(isSwitch),
    probeStartedAt: Date.now(),
    unavailableCountry: "",
    suggestedCountry: "",
    currentIp: "",
    currentCountry: "",
    currentCity: "",
    currentLat: null,
    currentLon: null,
    currentLatencyMs: 0,
    lastError: ""
  };
  await saveState(next);
  await setProxyConfig(next.activeHost, nextPort, next.bypassList);
  applyWebRtc(true, next.webrtcBlock !== false);
  await new Promise((r) => setTimeout(r, 60));

  probeAndUpdateIp(nextSid, country, seq);
  return memState;
}

async function handleDisconnect() {
  probeSeq++;
  await clearProxySettings();
  applyWebRtc(false, false);
  return saveState({
    connected: false,
    probing: false,
    switching: false,
    probeStartedAt: 0,
    unavailableCountry: "",
    suggestedCountry: "",
    currentIp: "",
    currentCountry: "",
    currentCity: "",
    currentLat: null,
    currentLon: null,
    currentLatencyMs: 0,
    lastError: ""
  });
}

async function handleRotate() {
  const prevIp = memState?.currentIp && /^\d+\.\d+\.\d+\.\d+$/.test(memState.currentIp) ? memState.currentIp : (memState.avoidIp || "");
  return handleConnect({ sessionId: randomHex(8), avoidIp: prevIp, rotateRetry: 0 }, true);
}

if (chrome?.webRequest?.onAuthRequired) {
  chrome.webRequest.onAuthRequired.addListener(
    (details, asyncCallback) => {
      const finish = (s) => {
        if (details.isProxy && s?.connected && s?.apiKey) {
          asyncCallback({ authCredentials: { username: buildProxyUsername(s), password: s.apiKey } });
        } else {
          asyncCallback({});
        }
      };
      if (authLoaded) finish(memState);
      else loadState().then(finish).catch(() => asyncCallback({}));
    },
    { urls: ["<all_urls>"] },
    ["asyncBlocking"]
  );
}

chrome.runtime.onInstalled.addListener(async () => {
  const s = await loadState();
  const updated = await saveState({ sessionId: randomHex(8), activePort: nextRotationPort(s.activePort), probing: false, switching: false });
  if (updated.connected) {
    await clearProxySettings();
    await setProxyConfig(updated.activeHost, updated.activePort, updated.bypassList);
    applyWebRtc(true, updated.webrtcBlock !== false);
    probeAndUpdateIp(updated.sessionId, updated.country, ++probeSeq);
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const s = await loadState();
  await saveState({ probing: false, switching: false });
  if (s.connected) {
    await setProxyConfig(s.activeHost, s.activePort, s.bypassList);
    applyWebRtc(true, s.webrtcBlock !== false);
  } else if (s.autoConnect) {
    await handleConnect({}, false);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      switch (msg.type) {
        case "GET_STATE": {
          const s = await loadState();
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s), poolCountries: livePoolCountries });
          return;
        }
        case "SYNC_POOLS": {
          const s = await loadState();
          await refreshLivePools(s.host);
          const cc = sanitizeCountry(s.pool, s.country);
          const next = cc !== s.country ? await saveState({ country: cc }) : s;
          sendResponse({ ok: true, state: next, username: buildProxyUsername(next), poolCountries: livePoolCountries });
          return;
        }
        case "CONNECT": {
          const cur = await loadState();
          const s = await handleConnect({ ...(msg.patch || {}), avoidIp: "", rotateRetry: 0 }, Boolean(cur.connected));
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          return;
        }
        case "DISCONNECT": {
          const s = await handleDisconnect();
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          return;
        }
        case "ROTATE_IP": {
          const s = await handleRotate();
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          return;
        }
        case "REFRESH_IP": {
          const cur = await loadState();
          if (cur.connected && !cur.probing && !cur.switching) {
            probeAndUpdateIp(cur.sessionId, cur.country, ++probeSeq);
          }
          sendResponse({ ok: true, state: memState, username: buildProxyUsername(memState) });
          return;
        }
        case "DISMISS_SUGGESTION": {
          const s = await saveState({ unavailableCountry: "", suggestedCountry: "", lastError: "" });
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          return;
        }
        case "UPDATE_CONFIG": {
          const cur = await loadState();
          const nextPool = ((msg.patch && msg.patch.pool) || cur.pool || "resi").toLowerCase();
          const nextCc = sanitizeCountry(nextPool, (msg.patch && msg.patch.country) ?? cur.country);
          const next = { ...cur, ...(msg.patch || {}), pool: nextPool, country: nextCc };
          if (next.connected && !String(next.apiKey || "").trim()) {
            await handleDisconnect();
            const s = await saveState({ ...next, connected: false, lastError: "API key required" });
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          } else if (next.connected) {
            const s = await handleConnect({ ...next, sessionId: randomHex(8) }, true);
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          } else {
            const s = await saveState(next);
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          }
          return;
        }
        default:
          sendResponse({ ok: false, error: "Unknown command" });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();
  return true;
});
