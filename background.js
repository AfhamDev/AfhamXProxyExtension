const ALL_RESI_COUNTRIES = [
  "rand","us","de","gb","ca","fr","jp","in","br","au","sg","nl","it","es","mx","kr","tr","id","vn","th","my","ph","za","ae","sa","pl","se","ch","ar","co","cl","eg","ng","ke","ua","ro","cz","at","be","dk","fi","no","pt","gr","ie","nz","tw","hk","il","ps","pk","bd","af","al","dz","ad","ao","ag","am","aw","az","bs","bh","bb","by","bz","bj","bt","bo","ba","bw","bn","bg","bf","bi","kh","cm","cv","cf","td","cn","cg","cd","cr","ci","hr","cy","dj","dm","do","ec","sv","gq","er","ee","sz","et","fj","ga","gm","ge","gh","gd","gt","gn","gw","gy","ht","hn","hu","is","iq","jm","jo","kz","kw","kg","la","lv","lb","ls","lr","ly","li","lt","lu","mk","mg","mw","mv","ml","mt","mr","mu","md","mc","mn","me","ma","mz","mm","na","np","ni","ne","om","pa","pg","py","pe","pr","qa","ru","rw","kn","lc","vc","ws","sm","st","sn","rs","sc","sl","sk","si","sb","so","ss","lk","sd","sr","sy","tj","tz","tl","tg","to","tt","tn","tm","ug","uy","uz","vu","ve","ye","zm","zw"
];

const DEFAULT_POOL_COUNTRIES = {
  resi: [...ALL_RESI_COUNTRIES],
  mobile: [...ALL_RESI_COUNTRIES],
  dc: ["rand", "us", "hk", "de", "sg", "cn", "gb", "nl", "fi", "ru", "ae", "ca"]
};

let livePoolCountries = {
  resi: [...DEFAULT_POOL_COUNTRIES.resi],
  mobile: [...DEFAULT_POOL_COUNTRIES.mobile],
  dc: [...DEFAULT_POOL_COUNTRIES.dc]
};

const DEFAULT_CONFIG = {
  connected: false,
  host: "direct.afhamxproxies.xyz",
  activeHost: "direct.afhamxproxies.xyz",
  port: 14700,
  activePort: 14700,
  scheme: "http",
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
  rotateRetry: 0,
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
  fallbackNotice: "",
  lastError: ""
};

let memState = { ...DEFAULT_CONFIG };
let authCacheLoaded = false;
let activeProbeSeq = 0;
let lastProbeAt = 0;

function randomHex(len = 8) {
  const bytes = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, len);
}

function nextRotationPort(curPort) {
  const cur = parseInt(curPort || 14700, 10);
  if (Number.isNaN(cur) || cur < 14700 || cur > 14799) {
    return 14700 + Math.floor(Math.random() * 100);
  }
  // Coprime stride (+13 mod 100) visits all 100 ports without repeating so Chrome never reuses an open H2 proxy socket.
  return 14700 + ((cur - 14700 + 13) % 100);
}

function sanitizeCountryForPool(pool, country) {
  const allowed = livePoolCountries[pool] || DEFAULT_POOL_COUNTRIES[pool] || DEFAULT_POOL_COUNTRIES.resi;
  const cc = (country || "rand").toLowerCase();
  return allowed.includes(cc) ? cc : "rand";
}

async function refreshLivePoolCountries(host) {
  const targetHost = (host || memState.host || "direct.afhamxproxies.xyz").trim();
  if (!targetHost) return livePoolCountries;
  try {
    const data = await fetchIpWithTimeout(`http://${targetHost}:14700/__afx/pools?_=${Date.now()}`, 1800);
    if (data && Array.isArray(data.dc) && data.dc.length > 0) {
      livePoolCountries.dc = data.dc.map((c) => String(c).toLowerCase());
    }
    if (data && Array.isArray(data.resi) && data.resi.length > 0) {
      livePoolCountries.resi = data.resi.map((c) => String(c).toLowerCase());
    }
    if (data && Array.isArray(data.mobile) && data.mobile.length > 0) {
      livePoolCountries.mobile = data.mobile.map((c) => String(c).toLowerCase());
    }
  } catch (_) {}
  return livePoolCountries;
}

function pickSuggestedCountry(pool, failedCountry) {
  const failed = (failedCountry || "").toLowerCase();
  const live = (livePoolCountries[pool] || []).filter((c) => c !== "rand" && c !== failed);
  if (live.length > 0) {
    return live[0];
  }
  const preferred = pool === "mobile"
    ? ["in", "us", "de", "gb", "ca", "fr", "it", "br", "jp"]
    : ["us", "de", "gb", "in", "ca", "fr", "es", "nl"];
  return preferred.find((c) => c !== failed) || (failed === "us" ? "de" : "us");
}

function buildProxyUsername(cfg) {
  const pool = (cfg.pool || "resi").toLowerCase();
  const country = sanitizeCountryForPool(pool, cfg.country);
  let user = `customer-${pool}-country-${country}`;
  const st = (cfg.state || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  const ct = (cfg.city || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (st) user += `-state-${st}`;
  if (ct) user += `-city-${ct}`;
  if (cfg.mode === "rotate") {
    user += "-rotate";
  } else {
    const sid = (cfg.sessionId || randomHex(8)).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || randomHex(8);
    const hold = cfg.hold || "30m";
    user += `-sessid_${sid}-hold${hold}`;
    if (cfg.avoidIp && /^\d+\.\d+\.\d+\.\d+$/.test(cfg.avoidIp)) {
      user += `-avoidip_${cfg.avoidIp.replace(/\./g, "_")}`;
    }
  }
  return user;
}

async function loadState() {
  const stored = await chrome.storage.local.get(DEFAULT_CONFIG);
  memState = { ...DEFAULT_CONFIG, ...stored };
  if (!memState.sessionId) {
    memState.sessionId = randomHex(8);
  }
  if (!memState.activePort || memState.activePort < 14700 || memState.activePort > 14799) {
    memState.activePort = 14700 + Math.floor(Math.random() * 100);
  }
  memState.country = sanitizeCountryForPool(memState.pool, memState.country);
  if ((memState.probing || memState.switching) && (!memState.probeStartedAt || Date.now() - memState.probeStartedAt > 25000)) {
    memState.probing = false;
    memState.switching = false;
    memState.probeStartedAt = 0;
  }
  authCacheLoaded = true;
  return memState;
}

async function saveState(patch) {
  if (!authCacheLoaded) {
    await loadState();
  }
  memState = { ...memState, ...patch };
  await chrome.storage.local.set(memState);
  updateBadge(memState);
  return memState;
}

function updateBadge(state) {
  if (!state.connected) {
    chrome.action.setBadgeText({ text: "" });
    return;
  }
  if (state.switching) {
    chrome.action.setBadgeText({ text: "..." });
    chrome.action.setBadgeBackgroundColor({ color: "#3f3f46" });
    return;
  }
  const cc = (state.currentCountry || state.country || "ON").toUpperCase();
  chrome.action.setBadgeText({ text: cc === "RAND" ? "ON" : cc.slice(0, 3) });
  chrome.action.setBadgeBackgroundColor({ color: "#18181b" });
}

function applyWebRtcPolicy(connected, webrtcBlock) {
  try {
    if (chrome?.privacy?.network?.webRTCIPHandlingPolicy) {
      const value = connected && webrtcBlock ? "disable_non_proxied_udp" : "default";
      chrome.privacy.network.webRTCIPHandlingPolicy.set({ value }, () => {});
    }
  } catch (_) {}
}

function parseBypassList(raw, activeHost) {
  const base = ["localhost", "127.0.0.1", "::1", "direct.afhamxproxies.xyz"];
  if (activeHost && !base.includes(activeHost)) base.push(activeHost);
  const extra = String(raw || "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set([...base, ...extra]));
}

function setProxyConfig(host, port, customBypass) {
  const targetHost = host || "direct.afhamxproxies.xyz";
  return new Promise((resolve) => {
    const config = {
      mode: "fixed_servers",
      rules: {
        singleProxy: {
          scheme: "http",
          host: targetHost,
          port: parseInt(port || 14700, 10)
        },
        bypassList: parseBypassList(customBypass, targetHost)
      }
    };
    chrome.proxy.settings.set({ value: config, scope: "regular" }, () => resolve());
  });
}

function clearProxySettings() {
  return new Promise((resolve) => {
    chrome.proxy.settings.set({ value: { mode: "system" }, scope: "regular" }, () => resolve());
  });
}

async function applyFreshProxyRoute(cfg, bumpPort = false) {
  const targetHost = cfg.host || "direct.afhamxproxies.xyz";
  const targetPort = bumpPort ? nextRotationPort(cfg.activePort) : (cfg.activePort || 14700);
  if (bumpPort) {
    await clearProxySettings();
    await new Promise((r) => setTimeout(r, 40));
  }
  await setProxyConfig(targetHost, targetPort, cfg.bypassList);
  applyWebRtcPolicy(Boolean(cfg.connected), cfg.webrtcBlock !== false);
  return { targetHost, targetPort };
}

async function fetchIpWithTimeout(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { cache: "no-store", signal: ctrl.signal });
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function probeAndUpdateIp(expectedSessionId, expectedCountry, probeSeq, silent = false) {
  const seq = probeSeq !== undefined ? probeSeq : ++activeProbeSeq;
  lastProbeAt = Date.now();
  const failsafe = silent ? null : setTimeout(async () => {
    if (seq !== activeProbeSeq) return;
    if (memState.connected && memState.sessionId === expectedSessionId && (memState.probing || memState.switching)) {
      const ccLower = (expectedCountry || "").toLowerCase();
      const sug = ccLower && ccLower !== "rand" ? pickSuggestedCountry(memState.pool, ccLower) : "";
      await clearProxySettings();
      applyWebRtcPolicy(false, false);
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
        unavailableCountry: ccLower && ccLower !== "rand" ? ccLower.toUpperCase() : "",
        suggestedCountry: sug,
        lastError: ccLower && ccLower !== "rand" ? `${ccLower.toUpperCase()} unavailable` : "No active node"
      });
    }
  }, 35000);

  let res = null;
  const t0 = Date.now();
  const tryIpWho = async () => {
    const d1 = await fetchIpWithTimeout(`https://ipwho.is/?_=${Date.now()}`, 8000);
    if (d1 && d1.ip && d1.country_code) {
      return {
        ip: d1.ip,
        cc: String(d1.country_code).toUpperCase(),
        city: d1.city ? String(d1.city) : "",
        lat: typeof d1.latitude === "number" ? d1.latitude : null,
        lon: typeof d1.longitude === "number" ? d1.longitude : null,
        latencyMs: Math.max(1, Date.now() - t0)
      };
    }
    throw new Error("ipwho empty");
  };
  const tryIpInfo = async () => {
    const d2 = await fetchIpWithTimeout(`https://ipinfo.io/json?_=${Date.now()}`, 8000);
    if (d2 && d2.ip) {
      let lat = null, lon = null;
      if (d2.loc && String(d2.loc).includes(",")) {
        const parts = String(d2.loc).split(",");
        const pLat = parseFloat(parts[0]), pLon = parseFloat(parts[1]);
        if (!Number.isNaN(pLat) && !Number.isNaN(pLon)) { lat = pLat; lon = pLon; }
      }
      return {
        ip: d2.ip,
        cc: d2.country ? String(d2.country).toUpperCase() : "",
        city: d2.city ? String(d2.city) : "",
        lat,
        lon,
        latencyMs: Math.max(1, Date.now() - t0)
      };
    }
    throw new Error("ipinfo empty");
  };

  const tryCountryIs = async () => {
    const d0 = await fetchIpWithTimeout(`https://api.country.is/?_=${Date.now()}`, 7000);
    if (d0 && d0.ip && d0.country) {
      return {
        ip: d0.ip,
        cc: String(d0.country).toUpperCase(),
        city: "",
        lat: null,
        lon: null,
        latencyMs: Math.max(1, Date.now() - t0)
      };
    }
    throw new Error("country.is empty");
  };

  try {
    res = await Promise.any([
      tryIpWho(),
      new Promise((resolve, reject) => setTimeout(() => tryCountryIs().then(resolve, reject), 250)),
      new Promise((resolve, reject) => setTimeout(() => tryIpInfo().then(resolve, reject), 500))
    ]);
  } catch (_) {
    res = null;
  }
  if (seq !== activeProbeSeq || !memState.connected || memState.sessionId !== expectedSessionId) { clearTimeout(failsafe); return; }

  if (!res) {
    const t2 = Date.now();
    const d3 = await fetchIpWithTimeout(`https://api.ipify.org?format=json&_=${Date.now()}`, 7000);
    if (seq !== activeProbeSeq || !memState.connected || memState.sessionId !== expectedSessionId) { clearTimeout(failsafe); return; }
    if (d3 && d3.ip) {
      res = {
        ip: d3.ip,
        cc: "",
        city: "",
        lat: null,
        lon: null,
        latencyMs: Math.max(1, Date.now() - t2)
      };
    }
  }

  // Final connectivity check: if Google 204 succeeds through the proxy, tunnel IS alive!
  let tunnelAlive = Boolean(res && res.ip);
  if (!tunnelAlive) {
    const ctrl = new AbortController();
    const gt = setTimeout(() => ctrl.abort(), 6000);
    try {
      await fetch(`https://www.google.com/generate_204?_=${Date.now()}`, { mode: "no-cors", cache: "no-store", signal: ctrl.signal });
      tunnelAlive = true;
    } catch (_) {
      tunnelAlive = false;
    } finally {
      clearTimeout(gt);
    }
  }

  clearTimeout(failsafe);
  if (seq !== activeProbeSeq || !memState.connected || memState.sessionId !== expectedSessionId) return;

  if (tunnelAlive) {
    const wantCcUpper = expectedCountry && expectedCountry !== "rand" ? expectedCountry.toUpperCase() : "";
    if (wantCcUpper && res && res.cc && res.cc !== wantCcUpper) {
      if ((memState.rotateRetry || 0) < 2) {
        handleConnect({ sessionId: randomHex(8), avoidIp: res.ip || memState.avoidIp || "", rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
        return;
      }
      const sug = pickSuggestedCountry(memState.pool, expectedCountry);
      await clearProxySettings();
      applyWebRtcPolicy(false, false);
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
        unavailableCountry: wantCcUpper,
        suggestedCountry: sug,
        fallbackNotice: "",
        lastError: `${wantCcUpper} unavailable (got ${res.cc})`
      });
      return;
    }
    if (memState.switching && memState.avoidIp && res && res.ip && res.ip === memState.avoidIp && (memState.rotateRetry || 0) < 2) {
      handleConnect({ sessionId: randomHex(8), avoidIp: memState.avoidIp, rotateRetry: (memState.rotateRetry || 0) + 1 }, true);
      return;
    }
    lastProbeAt = Date.now();
    await saveState({
      probing: false,
      switching: false,
      probeStartedAt: 0,
      currentIp: (res && res.ip) || "Active",
      currentCountry: (res && res.cc) || "",
      currentCity: (res && res.city) || "",
      currentLat: res && typeof res.lat === "number" ? res.lat : null,
      currentLon: res && typeof res.lon === "number" ? res.lon : null,
      currentLatencyMs: (res && res.latencyMs) || 0,
      unavailableCountry: "",
      suggestedCountry: "",
      lastError: ""
    });
    return;
  }

  if (silent) return;

  const ccLower = (expectedCountry || "").toLowerCase();
  const sug = ccLower && ccLower !== "rand" ? pickSuggestedCountry(memState.pool, ccLower) : "";
  await clearProxySettings();
  applyWebRtcPolicy(false, false);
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
    unavailableCountry: ccLower && ccLower !== "rand" ? ccLower.toUpperCase() : "",
    suggestedCountry: sug,
    fallbackNotice: "",
    lastError: ccLower && ccLower !== "rand" ? `${ccLower.toUpperCase()} unavailable` : "No active node"
  });
}

async function handleConnect(overrides = {}, isSwitch = false) {
  const cur = await loadState();
  const effectiveKey = String(overrides.apiKey ?? cur.apiKey ?? "").trim();
  if (!effectiveKey) {
    await clearProxySettings();
    applyWebRtcPolicy(false, false);
    return saveState({
      ...overrides,
      apiKey: "",
      connected: false,
      probing: false,
      switching: false,
      probeStartedAt: 0,
      currentIp: "",
      currentCountry: "",
      lastError: "API key required"
    });
  }
  const mergedPool = (overrides.pool || cur.pool || "resi").toLowerCase();
  const mergedCountry = sanitizeCountryForPool(mergedPool, overrides.country ?? cur.country);
  const countryChanged = mergedCountry !== cur.country;
  const mergedState = mergedPool === "dc"
    ? ""
    : (overrides.state !== undefined ? overrides.state : (countryChanged ? "" : (cur.state || "")));
  const mergedCity = mergedPool === "dc"
    ? ""
    : (overrides.city !== undefined ? overrides.city : (countryChanged ? "" : (cur.city || "")));
  const changedRoute =
    Boolean(isSwitch) ||
    mergedPool !== cur.pool ||
    countryChanged ||
    mergedState !== (cur.state || "") ||
    mergedCity !== (cur.city || "") ||
    !cur.connected;
  const nextPort = nextRotationPort(cur.activePort);
  const seq = ++activeProbeSeq;
  const next = {
    ...cur,
    ...overrides,
    pool: mergedPool,
    country: mergedCountry,
    state: mergedState,
    city: mergedCity,
    activeHost: overrides.host || cur.host || "direct.afhamxproxies.xyz",
    activePort: nextPort,
    sessionId: overrides.sessionId || (changedRoute ? randomHex(8) : (cur.sessionId || randomHex(8))),
    connected: true,
    probing: true,
    switching: Boolean(isSwitch),
    probeStartedAt: Date.now(),
    unavailableCountry: "",
    suggestedCountry: "",
    fallbackNotice: overrides.fallbackNotice || "",
    currentIp: "",
    currentCountry: "",
    currentCity: "",
    currentLat: null,
    currentLon: null,
    currentLatencyMs: 0,
    lastError: ""
  };
  await saveState(next);
  if (cur.connected || changedRoute) {
    await clearProxySettings();
    await new Promise((r) => setTimeout(r, 60));
  }
  await applyFreshProxyRoute({ ...next, activePort: nextPort }, false);
  await new Promise((r) => setTimeout(r, 150));

  probeAndUpdateIp(next.sessionId, next.country, seq);
  return memState;
}

async function handleDisconnect() {
  activeProbeSeq++;
  await clearProxySettings();
  applyWebRtcPolicy(false, false);
  return saveState({
    connected: false,
    probing: false,
    switching: false,
    probeStartedAt: 0,
    unavailableCountry: "",
    suggestedCountry: "",
    fallbackNotice: "",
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
  const prevIp = (memState && memState.currentIp && /^\d+\.\d+\.\d+\.\d+$/.test(memState.currentIp)) ? memState.currentIp : (memState.avoidIp || "");
  return handleConnect({ sessionId: randomHex(8), avoidIp: prevIp, rotateRetry: 0 }, true);
}

if (chrome?.webRequest?.onAuthRequired) {
  chrome.webRequest.onAuthRequired.addListener(
    (details, asyncCallback) => {
      const finish = (state) => {
        if (!state || !state.connected || !state.apiKey) {
          asyncCallback({});
          return;
        }
        if (details.isProxy) {
          asyncCallback({
            authCredentials: {
              username: buildProxyUsername(state),
              password: state.apiKey
            }
          });
          return;
        }
        asyncCallback({});
      };

      if (authCacheLoaded) {
        finish(memState);
      } else {
        loadState().then(finish).catch(() => asyncCallback({}));
      }
    },
    { urls: ["<all_urls>"] },
    ["asyncBlocking"]
  );
} else {
  console.warn("AfhamXProxies: chrome.webRequest.onAuthRequired unavailable (ensure Site access is On all sites and reload extension).");
}

chrome.runtime.onInstalled.addListener(async () => {
  const s = await loadState();
  const freshSid = randomHex(8);
  const freshPort = nextRotationPort(s.activePort);
  const updated = await saveState({ sessionId: freshSid, activePort: freshPort, probing: false, switching: false });
  if (updated.connected) {
    await applyFreshProxyRoute(updated, true);
    probeAndUpdateIp(updated.sessionId, updated.country);
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const s = await loadState();
  await saveState({ probing: false, switching: false });
  if (s.connected) {
    await applyFreshProxyRoute(s, false);
  } else if (s.autoConnect) {
    await handleConnect({}, false);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === "GET_STATE") {
        const s = await loadState();
        if (s.connected && !s.probing && !s.switching && Date.now() - lastProbeAt > 5000) {
          probeAndUpdateIp(s.sessionId, s.country, undefined, true);
        }
        sendResponse({ ok: true, state: s, username: buildProxyUsername(s), poolCountries: livePoolCountries });
        return;
      }
      if (msg.type === "SYNC_POOLS") {
        const s = await loadState();
        await refreshLivePoolCountries(s.host);
        const sanitized = sanitizeCountryForPool(s.pool, s.country);
        const next = sanitized !== s.country ? await saveState({ country: sanitized }) : s;
        sendResponse({ ok: true, state: next, username: buildProxyUsername(next), poolCountries: livePoolCountries });
        return;
      }
      if (msg.type === "CONNECT") {
        const cur = await loadState();
        const s = await handleConnect({ ...(msg.patch || {}), avoidIp: "", rotateRetry: 0 }, Boolean(cur.connected));
        sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
        return;
      }
      if (msg.type === "DISCONNECT") {
        const s = await handleDisconnect();
        sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
        return;
      }
      if (msg.type === "ROTATE_IP") {
        const s = await handleRotate();
        sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
        return;
      }
      if (msg.type === "REFRESH_IP") {
        const cur = await loadState();
        if (cur.connected && !cur.probing && !cur.switching) {
          probeAndUpdateIp(cur.sessionId, cur.country);
        }
        sendResponse({ ok: true, state: memState, username: buildProxyUsername(memState) });
        return;
      }
      if (msg.type === "DISMISS_SUGGESTION") {
        const s = await saveState({ unavailableCountry: "", suggestedCountry: "", fallbackNotice: "", lastError: "" });
        sendResponse({ ok: true, state: s, username: buildProxyUsername(s) });
        return;
      }
      if (msg.type === "UPDATE_CONFIG") {
        const cur = await loadState();
        const nextPool = ((msg.patch && msg.patch.pool) || cur.pool || "resi").toLowerCase();
        const nextCountry = sanitizeCountryForPool(nextPool, (msg.patch && msg.patch.country) ?? cur.country);
        const next = { ...cur, ...(msg.patch || {}), pool: nextPool, country: nextCountry };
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
      sendResponse({ ok: false, error: "Unknown command" });
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();
  return true;
});
