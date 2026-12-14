const DEFAULT_DC_COUNTRIES = ["rand", "us", "hk", "de", "sg", "cn", "gb", "nl", "fi", "ru", "ae", "ca"];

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
  lastProbeAt: 0,
  unavailableCountry: "",
  suggestedCountry: "",
  lastError: "",
  poolCountries: { resi: [], mobile: [], dc: [...DEFAULT_DC_COUNTRIES] }
};

let memState = { ...DEFAULT_CONFIG };
let authLoaded = false;
let loadPromise = null;
let opQueue = Promise.resolve();
let probeSeq = 0;
const authAttempts = new Map();

function enqueueOp(fn) {
  const next = opQueue.then(fn, fn);
  opQueue = next.catch(() => {});
  return next;
}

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

function getPoolCountries() {
  return memState.poolCountries || DEFAULT_CONFIG.poolCountries;
}

function sanitizeCountry(pool, country) {
  const cc = String(country || "rand").trim().toLowerCase();
  if (!cc || cc === "rand") return "rand";
  const pools = getPoolCountries();
  if (pool === "dc" && Array.isArray(pools.dc) && pools.dc.length > 0 && !pools.dc.includes(cc)) {
    return "rand";
  }
  return /^[a-z]{2}$/.test(cc) ? cc : "rand";
}

function pickSuggestedCountry(pool, failedCountry) {
  const failed = String(failedCountry || "").toLowerCase();
  const pools = getPoolCountries();
  const live = (pools[pool] || []).filter((c) => c !== "rand" && c !== failed);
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
    const sid = String(cfg.sessionId || "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || randomHex(8);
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

function updateBadge(s) {
  if (!s.connected) {
    chrome.action.setBadgeText({ text: "" });
  } else if (s.switching) {
    chrome.action.setBadgeText({ text: "..." });
    chrome.action.setBadgeBackgroundColor({ color: "#3f3f46" });
  } else {
    const cc = (s.currentCountry || s.country || "ON").toUpperCase();
    chrome.action.setBadgeText({ text: cc === "RAND" ? "ON" : cc.slice(0, 3) });
    chrome.action.setBadgeBackgroundColor({ color: "#18181b" });
  }
}

async function loadState() {
  if (authLoaded) return memState;
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const stored = await chrome.storage.local.get(DEFAULT_CONFIG);
    memState = { ...DEFAULT_CONFIG, ...stored };
    if (!memState.sessionId) memState.sessionId = randomHex(8);
    if (!Array.isArray(memState.recentIps)) memState.recentIps = [];
    if (!memState.poolCountries) memState.poolCountries = { ...DEFAULT_CONFIG.poolCountries };
    if (!memState.activePort || memState.activePort < 14700 || memState.activePort > 14799) {
      memState.activePort = 14700 + Math.floor(Math.random() * 100);
    }
    memState.country = sanitizeCountry(memState.pool, memState.country);
    if ((memState.probing || memState.switching) && (!memState.probeStartedAt || Date.now() - memState.probeStartedAt > 15000)) {
      memState.probing = false;
      memState.switching = false;
      memState.probeStartedAt = 0;
    }
    authLoaded = true;
    loadPromise = null;
    return memState;
  })();
  return loadPromise;
}

async function saveState(patch) {
  await loadState();
  memState = { ...memState, ...patch, stateSeq: (memState.stateSeq || 0) + 1 };
  await chrome.storage.local.set(memState);
  updateBadge(memState);
  return memState;
}

function applyWebRtc(connected, block) {
  try {
    if (chrome?.privacy?.network?.webRTCIPHandlingPolicy) {
      chrome.privacy.network.webRTCIPHandlingPolicy.set(
        { value: connected && block ? "disable_non_proxied_udp" : "default" },
        () => { void chrome.runtime.lastError; }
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
    }, () => {
      const err = chrome.runtime.lastError;
      resolve(err ? err.message : "");
    });
  });
}

function clearProxySettings() {
  return new Promise((resolve) => {
    chrome.proxy.settings.set({ value: { mode: "system" }, scope: "regular" }, () => {
      const err = chrome.runtime.lastError;
      resolve(err ? err.message : "");
    });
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
  await loadState();
  const targetHost = (host || memState.host || "direct.afhamxproxies.xyz").trim();
  if (!targetHost) return getPoolCountries();
  const data = await fetchJson(`http://${targetHost}:14700/__afx/pools?_=${Date.now()}`, 1800);
  if (data) {
    const nextPools = { ...getPoolCountries() };
    for (const k of ["dc", "resi", "mobile"]) {
      if (Array.isArray(data[k]) && data[k].length > 0) {
        const list = data[k].map((c) => String(c).toLowerCase());
        nextPools[k] = list.includes("rand") ? list : ["rand", ...list];
      }
    }
    await saveState({ poolCountries: nextPools });
  }
  return getPoolCountries();
}

async function probeAndUpdateIp(expectedSid, expectedCountry, seq) {
  // Keep MV3 service worker alive while probe runs + set alarm watchdog in case SW is killed
  const keepAlive = setInterval(() => {
    try { chrome.runtime.getPlatformInfo(() => { void chrome.runtime.lastError; }); } catch (_) {}
  }, 4000);
  try { chrome.alarms.create("probeWatchdog", { delayInMinutes: 0.35 }); } catch (_) {}

  const failsafe = setTimeout(() => {
    if (seq !== probeSeq || !memState.connected || memState.sessionId !== expectedSid) return;
    if (memState.probing || memState.switching) {
      enqueueOp(() => saveState({ probing: false, switching: false, probeStartedAt: 0, currentIp: memState.currentIp || "Active" }));
    }
  }, 12000);

  const tryIpWho = async () => {
    const t = Date.now();
    const d = await fetchJson(`https://ipwho.is/?_=${t}`, 2400);
    if (d && d.ip && d.country_code) {
      return {
        ip: d.ip,
        cc: String(d.country_code).toUpperCase(),
        city: d.city ? String(d.city) : "",
        lat: typeof d.latitude === "number" ? d.latitude : null,
        lon: typeof d.longitude === "number" ? d.longitude : null,
        latencyMs: Math.max(1, Date.now() - t)
      };
    }
    throw new Error("ipwho empty");
  };
  const tryCountryIs = async () => {
    const t = Date.now();
    const d = await fetchJson(`https://api.country.is/?_=${t}`, 2400);
    if (d && d.ip && d.country) {
      return { ip: d.ip, cc: String(d.country).toUpperCase(), city: "", lat: null, lon: null, latencyMs: Math.max(1, Date.now() - t) };
    }
    throw new Error("country.is empty");
  };
  const tryIpInfo = async () => {
    const t = Date.now();
    const d = await fetchJson(`https://ipinfo.io/json?_=${t}`, 2400);
    if (d && d.ip && d.country) {
      let lat = null, lon = null;
      if (d.loc && String(d.loc).includes(",")) {
        const [a, b] = String(d.loc).split(",").map(parseFloat);
        if (!Number.isNaN(a) && !Number.isNaN(b)) { lat = a; lon = b; }
      }
      return { ip: d.ip, cc: String(d.country).toUpperCase(), city: d.city ? String(d.city) : "", lat, lon, latencyMs: Math.max(1, Date.now() - t) };
    }
    throw new Error("ipinfo empty");
  };

  let res = null;
  try {
    // First single-socket check establishes sticky session cleanly without racing 3 nodes
    res = await tryIpWho();
  } catch (_) {
    if (seq === probeSeq && memState.connected && memState.sessionId === expectedSid) {
      try {
        res = await Promise.any([tryCountryIs(), tryIpInfo()]);
      } catch (_) {
        res = null;
      }
    }
  } finally {
    clearInterval(keepAlive);
    clearTimeout(failsafe);
    try { chrome.alarms.clear("probeWatchdog"); } catch (_) {}
  }

  if (seq !== probeSeq || !memState.connected || memState.sessionId !== expectedSid) return;

  const wantCc = expectedCountry && expectedCountry !== "rand" ? expectedCountry.toUpperCase() : "";
  if (res && res.ip) {
    if (wantCc && res.cc && res.cc !== wantCc) {
      if ((memState.rotateRetry || 0) < 2) {
        await handleConnect({ sessionId: randomHex(8), avoidIp: res.ip, rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
        return;
      }
      await clearProxySettings();
      applyWebRtc(false, false);
      await enqueueOp(() => saveState({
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
      }));
      return;
    }

    const recent = Array.isArray(memState.recentIps) ? memState.recentIps : [];
    const hitDuplicate = memState.switching && (res.ip === memState.avoidIp || recent.includes(res.ip));
    if (hitDuplicate && (memState.rotateRetry || 0) < 2) {
      await handleConnect({ sessionId: randomHex(8), avoidIp: res.ip, rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
      return;
    }

    const nextRecent = [res.ip, ...recent.filter((x) => x !== res.ip)].slice(0, 5);
    await enqueueOp(() => saveState({
      probing: false,
      switching: false,
      probeStartedAt: 0,
      lastProbeAt: Date.now(),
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
    }));
    return;
  }

  await clearProxySettings();
  applyWebRtc(false, false);
  await enqueueOp(() => saveState({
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
    lastError: wantCc ? `${wantCc} unavailable` : (memState.lastError || "No active node")
  }));
}

async function handleConnect(overrides = {}, isSwitch = false) {
  return enqueueOp(async () => {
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

    const proxyErr = await setProxyConfig(next.activeHost, nextPort, next.bypassList);
    if (proxyErr) {
      return saveState({ connected: false, probing: false, switching: false, probeStartedAt: 0, lastError: `Proxy blocked: ${proxyErr}` });
    }
    applyWebRtc(true, next.webrtcBlock !== false);
    await new Promise((r) => setTimeout(r, 40));

    probeAndUpdateIp(nextSid, country, seq).catch(() => {});
    return memState;
  });
}

async function handleDisconnect() {
  return enqueueOp(async () => {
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
  });
}

async function handleRotate() {
  await loadState();
  const prevIp = memState?.currentIp && /^\d+\.\d+\.\d+\.\d+$/.test(memState.currentIp) ? memState.currentIp : (memState.avoidIp || "");
  return handleConnect({ sessionId: randomHex(8), avoidIp: prevIp, rotateRetry: 0 }, true);
}

if (chrome?.webRequest?.onAuthRequired) {
  chrome.webRequest.onAuthRequired.addListener(
    (details, asyncCallback) => {
      const finish = (s) => {
        if (!details.isProxy || !s?.connected || !s?.apiKey) {
          asyncCallback({});
          return;
        }
        const now = Date.now();
        const prev = authAttempts.get(details.requestId);
        const count = prev && now - prev.ts < 15000 ? prev.count + 1 : 1;
        authAttempts.set(details.requestId, { count, ts: now });
        if (authAttempts.size > 200) {
          for (const [k, v] of authAttempts) {
            if (now - v.ts > 15000) authAttempts.delete(k);
          }
        }
        if (count > 2) {
          saveState({ lastError: "Proxy authentication failed (check API key)" }).catch(() => {});
          asyncCallback({ cancel: true });
          return;
        }
        asyncCallback({ authCredentials: { username: buildProxyUsername(s), password: s.apiKey } });
      };
      if (authLoaded) finish(memState);
      else loadState().then(finish).catch(() => asyncCallback({}));
    },
    { urls: ["<all_urls>"] },
    ["asyncBlocking"]
  );
}

if (chrome?.alarms?.onAlarm) {
  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm?.name === "probeWatchdog") {
      const s = await loadState();
      if ((s.probing || s.switching) && s.probeStartedAt && Date.now() - s.probeStartedAt > 14000) {
        await enqueueOp(() => saveState({ probing: false, switching: false, probeStartedAt: 0, currentIp: s.currentIp || "Active" }));
      }
    }
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const s = await loadState();
  const updated = await saveState({ sessionId: randomHex(8), activePort: nextRotationPort(s.activePort), probing: false, switching: false });
  if (updated.connected && updated.apiKey) {
    await setProxyConfig(updated.activeHost, updated.activePort, updated.bypassList);
    applyWebRtc(true, updated.webrtcBlock !== false);
    probeAndUpdateIp(updated.sessionId, updated.country, ++probeSeq).catch(() => {});
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const s = await loadState();
  await saveState({ probing: false, switching: false });
  refreshLivePools(s.host).catch(() => {});
  if (s.connected && s.apiKey) {
    await setProxyConfig(s.activeHost, s.activePort, s.bypassList);
    applyWebRtc(true, s.webrtcBlock !== false);
  } else if (s.connected && !s.apiKey) {
    await handleDisconnect();
  } else if (s.autoConnect && s.apiKey) {
    await handleConnect({}, false);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      switch (msg.type) {
        case "GET_STATE": {
          const s = await loadState();
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s), poolCountries: getPoolCountries() });
          return;
        }
        case "SYNC_POOLS": {
          const s = await loadState();
          const pools = await refreshLivePools(s.host);
          const cc = sanitizeCountry(s.pool, s.country);
          const next = cc !== s.country ? await saveState({ country: cc }) : s;
          sendResponse({ ok: true, state: next, username: buildProxyUsername(next), poolCountries: pools });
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
          const stale = !cur.currentIp || !cur.lastProbeAt || Date.now() - cur.lastProbeAt > 60000;
          if (cur.connected && !cur.probing && !cur.switching && stale) {
            const s = await saveState({ probing: true, probeStartedAt: Date.now() });
            probeAndUpdateIp(s.sessionId, s.country, ++probeSeq).catch(() => {});
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
            return;
          }
          sendResponse({ ok: true, state: cur, username: buildProxyUsername(cur) });
          return;
        }
        case "DISMISS_SUGGESTION": {
          const s = await saveState({ unavailableCountry: "", suggestedCountry: "", lastError: "" });
          sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          return;
        }
        case "UPDATE_CONFIG": {
          const cur = await loadState();
          const patch = msg.patch || {};
          const nextPool = (patch.pool || cur.pool || "resi").toLowerCase();
          const nextCc = sanitizeCountry(nextPool, patch.country ?? cur.country);
          const nextApiKey = String(patch.apiKey ?? cur.apiKey ?? "").trim();
          if (cur.connected && !nextApiKey) {
            await handleDisconnect();
            const s = await saveState({ apiKey: "", pool: nextPool, country: nextCc, connected: false, lastError: "API key required" });
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          } else if (cur.connected) {
            const s = await handleConnect({ ...patch, pool: nextPool, country: nextCc, avoidIp: "", rotateRetry: 0, sessionId: randomHex(8) }, true);
            sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
          } else {
            const s = await saveState({ ...patch, pool: nextPool, country: nextCc });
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
