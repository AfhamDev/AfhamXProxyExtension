const COUNTRIES = [
  { code: "rand", name: "Random", lat: 28.0, lon: -35.0 },
  { code: "nl", name: "Netherlands", lat: 52.37, lon: 4.9 },
  { code: "es", name: "Spain", lat: 40.42, lon: -3.7 },
  { code: "fr", name: "France", lat: 48.85, lon: 2.35 },
  { code: "gb", name: "United Kingdom", lat: 51.5, lon: -0.12 },
  { code: "de", name: "Germany", lat: 50.11, lon: 8.68 },
  { code: "us", name: "United States", lat: 39.8, lon: -98.5 },
  { code: "pl", name: "Poland", lat: 52.23, lon: 21.01 },
  { code: "ca", name: "Canada", lat: 45.42, lon: -75.69 },
  { code: "it", name: "Italy", lat: 41.9, lon: 12.49 },
  { code: "se", name: "Sweden", lat: 59.33, lon: 18.06 },
  { code: "at", name: "Austria", lat: 48.21, lon: 16.37 },
  { code: "be", name: "Belgium", lat: 50.85, lon: 4.35 },
  { code: "hk", name: "Hong Kong", lat: 22.32, lon: 114.17 },
  { code: "sg", name: "Singapore", lat: 1.35, lon: 103.82 },
  { code: "ae", name: "United Arab Emirates", lat: 25.2, lon: 55.27 },
  { code: "ru", name: "Russia", lat: 55.75, lon: 37.62 },
  { code: "cn", name: "China", lat: 31.23, lon: 121.47 },
  { code: "pk", name: "Pakistan", lat: 31.52, lon: 74.36 },
  { code: "kz", name: "Kazakhstan", lat: 51.16, lon: 71.47 },
  { code: "fi", name: "Finland", lat: 60.17, lon: 24.94 },
  { code: "jp", name: "Japan", lat: 35.68, lon: 139.77 },
  { code: "au", name: "Australia", lat: -33.87, lon: 151.21 },
  { code: "br", name: "Brazil", lat: -23.55, lon: -46.63 },
  { code: "in", name: "India", lat: 19.08, lon: 72.88 },
  { code: "id", name: "Indonesia", lat: -6.21, lon: 106.85 },
  { code: "kr", name: "South Korea", lat: 37.57, lon: 126.98 },
  { code: "tr", name: "Turkey", lat: 41.01, lon: 28.98 },
  { code: "ch", name: "Switzerland", lat: 47.37, lon: 8.54 },
  { code: "ro", name: "Romania", lat: 44.43, lon: 26.1 },
  { code: "cz", name: "Czechia", lat: 50.08, lon: 14.44 },
  { code: "pt", name: "Portugal", lat: 38.72, lon: -9.14 },
  { code: "mx", name: "Mexico", lat: 19.43, lon: -99.13 },
  { code: "no", name: "Norway", lat: 59.91, lon: 10.75 },
  { code: "ps", name: "Palestine", lat: 31.95, lon: 35.23 }
];

const ALL_RESI_COUNTRIES = [
  "rand","us","de","gb","ca","fr","jp","in","br","au","sg","nl","it","es","mx","kr","tr","id","vn","th","my","ph","za","ae","sa","pl","se","ch","ar","co","cl","eg","ng","ke","ua","ro","cz","at","be","dk","fi","no","pt","gr","ie","nz","tw","hk","il","ps","pk","bd","af","al","dz","ad","ao","ag","am","aw","az","bs","bh","bb","by","bz","bj","bt","bo","ba","bw","bn","bg","bf","bi","kh","cm","cv","cf","td","cn","cg","cd","cr","ci","hr","cy","dj","dm","do","ec","sv","gq","er","ee","sz","et","fj","ga","gm","ge","gh","gd","gt","gn","gw","gy","ht","hn","hu","is","iq","jm","jo","kz","kw","kg","la","lv","lb","ls","lr","ly","li","lt","lu","mk","mg","mw","mv","ml","mt","mr","mu","md","mc","mn","me","ma","mz","mm","na","np","ni","ne","om","pa","pg","py","pe","pr","qa","ru","rw","kn","lc","vc","ws","sm","st","sn","rs","sc","sl","sk","si","sb","so","ss","lk","sd","sr","sy","tj","tz","tl","tg","to","tt","tn","tm","ug","uy","uz","vu","ve","ye","zm","zw"
];

let POOL_COUNTRIES = {
  resi: [...ALL_RESI_COUNTRIES],
  mobile: [...ALL_RESI_COUNTRIES],
  dc: ["rand", "us", "hk", "de", "sg", "cn", "gb", "nl", "fi", "ru", "ae", "ca"]
};

const regionDisplay = typeof Intl !== "undefined" && Intl.DisplayNames
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;

const EXTRA_COORDS = {
  vn: [14.06, 108.28], th: [15.87, 100.99], my: [4.21, 101.98], ph: [12.88, 121.77],
  za: [-30.56, 22.94], sa: [23.89, 45.08], ar: [-38.42, -63.62], co: [4.57, -74.3],
  cl: [-35.68, -71.54], eg: [26.82, 30.8], ng: [9.08, 8.68], ke: [-0.02, 37.91],
  ua: [48.38, 31.17], ro: [45.94, 24.97], dk: [56.26, 9.5], gr: [39.07, 21.82],
  ie: [53.41, -8.24], nz: [-40.9, 174.89], tw: [23.7, 120.96], il: [31.05, 34.85],
  bd: [23.68, 90.36], ps: [31.95, 35.23], lv: [56.88, 24.6], bg: [42.73, 25.49], hu: [47.16, 19.5],
  sk: [48.67, 19.7], rs: [44.02, 21.01], ge: [42.32, 43.36], ma: [31.79, -7.09],
  pe: [-9.19, -75.02], ec: [-1.83, -78.18], ve: [6.42, -66.59], uy: [-32.52, -55.77],
  uz: [41.38, 64.59], kw: [29.31, 47.48], qa: [25.35, 51.18], om: [21.47, 55.98]
};

function getCountryMeta(code) {
  const cc = (code || "rand").toLowerCase();
  if (COUNTRY_MAP[cc]) return COUNTRY_MAP[cc];
  let name = cc.toUpperCase();
  try {
    if (regionDisplay && cc.length === 2) {
      name = regionDisplay.of(cc.toUpperCase()) || name;
    }
  } catch (_) {}
  const coords = EXTRA_COORDS[cc] || [20.0, 0.0];
  return { code: cc, name, lat: coords[0], lon: coords[1] };
}

const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
const COUNTRY_STATES = {
  us: [
    { type: "state", value: "california", name: "California", code: "CA" },
    { type: "state", value: "texas", name: "Texas", code: "TX" },
    { type: "state", value: "new_york", name: "New York", code: "NY" },
    { type: "state", value: "florida", name: "Florida", code: "FL" },
    { type: "state", value: "illinois", name: "Illinois", code: "IL" },
    { type: "state", value: "washington", name: "Washington", code: "WA" },
    { type: "state", value: "pennsylvania", name: "Pennsylvania", code: "PA" },
    { type: "state", value: "ohio", name: "Ohio", code: "OH" },
    { type: "state", value: "georgia", name: "Georgia", code: "GA" },
    { type: "state", value: "virginia", name: "Virginia", code: "VA" },
    { type: "state", value: "new_jersey", name: "New Jersey", code: "NJ" },
    { type: "state", value: "arizona", name: "Arizona", code: "AZ" },
    { type: "state", value: "massachusetts", name: "Massachusetts", code: "MA" },
    { type: "state", value: "michigan", name: "Michigan", code: "MI" },
    { type: "state", value: "north_carolina", name: "North Carolina", code: "NC" }
  ],
  gb: [
    { type: "city", value: "london", name: "London", code: "LON" },
    { type: "city", value: "manchester", name: "Manchester", code: "MAN" },
    { type: "city", value: "birmingham", name: "Birmingham", code: "BHX" }
  ],
  ca: [
    { type: "city", value: "toronto", name: "Toronto", code: "YYZ" },
    { type: "city", value: "vancouver", name: "Vancouver", code: "YVR" },
    { type: "city", value: "montreal", name: "Montreal", code: "YUL" }
  ],
  de: [
    { type: "city", value: "frankfurt", name: "Frankfurt", code: "FRA" },
    { type: "city", value: "berlin", name: "Berlin", code: "BER" },
    { type: "city", value: "munich", name: "Munich", code: "MUC" }
  ],
  in: [
    { type: "city", value: "mumbai", name: "Mumbai", code: "BOM" },
    { type: "city", value: "delhi", name: "Delhi", code: "DEL" },
    { type: "city", value: "bangalore", name: "Bangalore", code: "BLR" },
    { type: "city", value: "hyderabad", name: "Hyderabad", code: "HYD" }
  ],
  au: [
    { type: "city", value: "sydney", name: "Sydney", code: "SYD" },
    { type: "city", value: "melbourne", name: "Melbourne", code: "MEL" }
  ],
  fr: [
    { type: "city", value: "paris", name: "Paris", code: "PAR" },
    { type: "city", value: "marseille", name: "Marseille", code: "MRS" }
  ],
  nl: [
    { type: "city", value: "amsterdam", name: "Amsterdam", code: "AMS" },
    { type: "city", value: "rotterdam", name: "Rotterdam", code: "RTM" }
  ],
  jp: [
    { type: "city", value: "tokyo", name: "Tokyo", code: "TYO" },
    { type: "city", value: "osaka", name: "Osaka", code: "OSA" }
  ]
};
let currentState = null;
let drillCountry = null;

const emblemImg = new Image();
emblemImg.src = "icons/emblem.png";

const flagImgCache = {};
function getFlagImg(code) {
  const cc = (code || "rand").toLowerCase();
  if (cc === "rand") return emblemImg;
  if (!flagImgCache[cc]) {
    const img = new Image();
    img.src = `flags/${cc}.svg`;
    flagImgCache[cc] = img;
  }
  return flagImgCache[cc];
}

const globe = {
  yaw: 0.14,
  pitch: 0.84,
  targetYaw: 0.14,
  targetPitch: 0.84,
  zoom: 1.0,
  targetZoom: 1.0,
  landDots: [],
  pulse: 0,
  dragging: false,
  lastX: 0,
  lastY: 0,
  manualUntil: 0
};

function initGlobeInteraction() {
  const canvas = document.getElementById("globeCanvas");
  if (!canvas) return;
  canvas.style.cursor = "grab";
  canvas.addEventListener("mousedown", (e) => {
    globe.dragging = true;
    globe.lastX = e.clientX;
    globe.lastY = e.clientY;
    canvas.style.cursor = "grabbing";
  });
  window.addEventListener("mousemove", (e) => {
    if (!globe.dragging) return;
    const dx = e.clientX - globe.lastX;
    const dy = e.clientY - globe.lastY;
    globe.lastX = e.clientX;
    globe.lastY = e.clientY;
    globe.targetYaw += dx * 0.012;
    globe.targetPitch = Math.max(-1.25, Math.min(1.25, globe.targetPitch + dy * 0.012));
    globe.manualUntil = Date.now() + 4500;
  });
  window.addEventListener("mouseup", () => {
    if (!globe.dragging) return;
    globe.dragging = false;
    canvas.style.cursor = "grab";
  });
}

function latLonToVec(latDeg, lonDeg) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return {
    x: Math.cos(lat) * Math.sin(lon),
    y: Math.sin(lat),
    z: Math.cos(lat) * Math.cos(lon)
  };
}

function initGlobePoints() {
  const raw = Array.isArray(window.WORLD_LAND_DOTS) ? window.WORLD_LAND_DOTS : [];
  globe.landDots = raw.map(([lat, lon]) => latLonToVec(lat, lon));
}

function projectPoint(v, yaw, pitch, cx, cy, R) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = v.x * cosY - v.z * sinY;
  const z1 = v.x * sinY + v.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = v.y * cosP - z1 * sinP;
  const z2 = v.y * sinP + z1 * cosP;

  return { sx: cx + x1 * R, sy: cy - y2 * R, z: z2 };
}

function shortestAngleDiff(target, current) {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function focusGlobeOnCountry(code) {
  const c = getCountryMeta(code || "rand");
  globe.targetYaw = (c.lon * Math.PI) / 180;
  globe.targetPitch = (c.lat * Math.PI) / 180;
}

function drawCircularCountryBadge(ctx, x, y, r, code) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  const x0 = x - r;
  const y0 = y - r;
  const d = r * 2;
  const cc = (code || "rand").toLowerCase();
  const img = getFlagImg(cc);

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(x0, y0, d, d);
    if (cc === "rand") {
      ctx.drawImage(img, x - r * 0.78, y - r * 0.78, r * 1.56, r * 1.56);
    } else {
      ctx.drawImage(img, x0, y0, d, d);
    }
    ctx.restore();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  const hStripes = (c1, c2, c3) => {
    ctx.fillStyle = c1; ctx.fillRect(x0, y0, d, d / 3);
    ctx.fillStyle = c2; ctx.fillRect(x0, y0 + d / 3, d, d / 3);
    ctx.fillStyle = c3; ctx.fillRect(x0, y0 + (2 * d) / 3, d, d / 3);
  };
  const vStripes = (c1, c2, c3) => {
    ctx.fillStyle = c1; ctx.fillRect(x0, y0, d / 3, d);
    ctx.fillStyle = c2; ctx.fillRect(x0 + d / 3, y0, d / 3, d);
    ctx.fillStyle = c3; ctx.fillRect(x0 + (2 * d) / 3, y0, d / 3, d);
  };

  switch (code) {
    case "nl": hStripes("#ae1c28", "#ffffff", "#21468b"); break;
    case "de": hStripes("#000000", "#dd0000", "#ffce00"); break;
    case "ru": hStripes("#ffffff", "#0039a6", "#d52b1e"); break;
    case "at": hStripes("#ed2939", "#ffffff", "#ed2939"); break;
    case "es":
      ctx.fillStyle = "#aa151b"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#f1bf00"; ctx.fillRect(x0, y0 + d * 0.25, d, d * 0.5);
      break;
    case "fr": vStripes("#0055a4", "#ffffff", "#ef4135"); break;
    case "it": vStripes("#009246", "#ffffff", "#ce2b37"); break;
    case "be": vStripes("#000000", "#fae042", "#ed2939"); break;
    case "pl":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d, d / 2);
      ctx.fillStyle = "#dc143c"; ctx.fillRect(x0, y0 + d / 2, d, d / 2);
      break;
    case "se":
      ctx.fillStyle = "#006aa7"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#fecc00";
      ctx.fillRect(x0 + d * 0.3, y0, d * 0.16, d);
      ctx.fillRect(x0, y0 + d * 0.42, d, d * 0.16);
      break;
    case "gb":
      ctx.fillStyle = "#012169"; ctx.fillRect(x0, y0, d, d);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + d, y0 + d); ctx.moveTo(x0 + d, y0); ctx.lineTo(x0, y0 + d); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 2.6, y0, 5.2, d); ctx.fillRect(x0, y - 2.6, d, 5.2);
      ctx.fillStyle = "#c8102e";
      ctx.fillRect(x - 1.5, y0, 3, d); ctx.fillRect(x0, y - 1.5, d, 3);
      break;
    case "us":
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#b22234" : "#ffffff";
        ctx.fillRect(x0, y0 + (i * d) / 7, d, d / 7 + 0.5);
      }
      ctx.fillStyle = "#3c3b6e"; ctx.fillRect(x0, y0, d * 0.48, d * 0.52);
      break;
    case "ca":
      vStripes("#ff0000", "#ffffff", "#ff0000");
      ctx.fillStyle = "#ff0000";
      ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
      break;
    case "ae":
      hStripes("#00732f", "#ffffff", "#000000");
      ctx.fillStyle = "#ff0000"; ctx.fillRect(x0, y0, d * 0.28, d);
      break;
    case "pk":
      ctx.fillStyle = "#01411c"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d * 0.26, d);
      break;
    case "sg":
      ctx.fillStyle = "#ef3340"; ctx.fillRect(x0, y0, d, d / 2);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0 + d / 2, d, d / 2);
      break;
    case "hk":
      ctx.fillStyle = "#de2910"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
      break;
    case "cn":
      ctx.fillStyle = "#de2910"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffde00"; ctx.beginPath(); ctx.arc(x0 + d * 0.3, y0 + d * 0.32, r * 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    case "kz":
      ctx.fillStyle = "#00afca"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#fec50c"; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
      break;
    case "ro": vStripes("#002b7f", "#fcd116", "#ce1126"); break;
    case "pt":
      ctx.fillStyle = "#006600"; ctx.fillRect(x0, y0, d * 0.4, d);
      ctx.fillStyle = "#ff0000"; ctx.fillRect(x0 + d * 0.4, y0, d * 0.6, d);
      ctx.fillStyle = "#ffff00"; ctx.beginPath(); ctx.arc(x0 + d * 0.4, y, r * 0.25, 0, Math.PI * 2); ctx.fill();
      break;
    case "ch":
      ctx.fillStyle = "#d52b1e"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - r * 0.16, y - r * 0.52, r * 0.32, r * 1.04);
      ctx.fillRect(x - r * 0.52, y - r * 0.16, r * 1.04, r * 0.32);
      break;
    case "cz":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d, d / 2);
      ctx.fillStyle = "#d7141a"; ctx.fillRect(x0, y0 + d / 2, d, d / 2);
      ctx.fillStyle = "#11457e";
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.lineTo(x0, y0 + d); ctx.closePath(); ctx.fill();
      break;
    case "fi":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#003580";
      ctx.fillRect(x0 + d * 0.28, y0, d * 0.2, d);
      ctx.fillRect(x0, y0 + d * 0.4, d, d * 0.2);
      break;
    case "no":
      ctx.fillStyle = "#ba0c2f"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x0 + d * 0.26, y0, d * 0.24, d);
      ctx.fillRect(x0, y0 + d * 0.38, d, d * 0.24);
      ctx.fillStyle = "#00205b";
      ctx.fillRect(x0 + d * 0.32, y0, d * 0.12, d);
      ctx.fillRect(x0, y0 + d * 0.44, d, d * 0.12);
      break;
    case "jp":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#bc002d"; ctx.beginPath(); ctx.arc(x, y, r * 0.38, 0, Math.PI * 2); ctx.fill();
      break;
    case "br":
      ctx.fillStyle = "#009c3b"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffdf00";
      ctx.beginPath(); ctx.moveTo(x, y0 + 2); ctx.lineTo(x0 + d - 2, y); ctx.lineTo(x, y0 + d - 2); ctx.lineTo(x0 + 2, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#002776"; ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
      break;
    case "mx":
      vStripes("#006847", "#ffffff", "#ce1126");
      ctx.fillStyle = "#8b5a2b"; ctx.beginPath(); ctx.arc(x, y, r * 0.18, 0, Math.PI * 2); ctx.fill();
      break;
    case "tr":
      ctx.fillStyle = "#e30a17"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x - r * 0.12, y, r * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e30a17"; ctx.beginPath(); ctx.arc(x - r * 0.02, y, r * 0.27, 0, Math.PI * 2); ctx.fill();
      break;
    case "in":
      hStripes("#ff9933", "#ffffff", "#138808");
      ctx.fillStyle = "#000080"; ctx.beginPath(); ctx.arc(x, y, r * 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    case "id":
      ctx.fillStyle = "#ce1126"; ctx.fillRect(x0, y0, d, d / 2);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0 + d / 2, d, d / 2);
      break;
    case "kr":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#cd2e3a"; ctx.beginPath(); ctx.arc(x, y, r * 0.34, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#0047a0"; ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, Math.PI); ctx.fill();
      break;
    case "au":
      ctx.fillStyle = "#012169"; ctx.fillRect(x0, y0, d, d);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x0 + d * 0.2, y0, d * 0.12, d * 0.5);
      ctx.fillRect(x0, y0 + d * 0.2, d * 0.5, d * 0.12);
      ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.25, r * 0.16, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(x0, y0, d, d);
      if (code && code !== "rand" && code.length === 2) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(code.toUpperCase(), x, y + 0.5);
      } else if (emblemImg.complete && emblemImg.naturalWidth > 0) {
        ctx.drawImage(emblemImg, x - r * 0.78, y - r * 0.78, r * 1.56, r * 1.56);
      }
      break;
  }
  ctx.restore();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function renderGlobe() {
  const canvas = document.getElementById("globeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.43;

  const connected = Boolean(currentState?.connected);
  const switching = Boolean(currentState?.switching || currentState?.probing);
  const isCyan = connected && !switching && Boolean(currentState?.currentIp) && !currentState?.unavailableCountry;

  globe.targetZoom = isCyan ? 1.42 : 1.0;
  globe.zoom += (globe.targetZoom - globe.zoom) * 0.08;
  // Outer sphere radius always fits cleanly inside canvas (height 204px); zoom scales inner dots
  const R = isCyan ? 72 : 64;
  const dotR = R * globe.zoom;

  globe.pulse += switching ? 0.15 : 0.05;
  if (!connected && !switching && !globe.dragging && Date.now() > globe.manualUntil) {
    globe.targetYaw += 0.0028;
  } else if (isCyan && !globe.dragging && Date.now() > globe.manualUntil) {
    const hasCoords = typeof currentState?.currentLat === "number" && typeof currentState?.currentLon === "number";
    const meta = getCountryMeta((currentState?.currentCountry || currentState?.country || "rand").toLowerCase());
    const tLat = hasCoords ? currentState.currentLat : meta.lat;
    const tLon = hasCoords ? currentState.currentLon : meta.lon;
    globe.targetYaw = (tLon * Math.PI) / 180;
    globe.targetPitch = (tLat * Math.PI) / 180;
  }

  globe.yaw += shortestAngleDiff(globe.targetYaw, globe.yaw) * (globe.dragging ? 0.45 : 0.12);
  globe.pitch += (globe.targetPitch - globe.pitch) * (globe.dragging ? 0.45 : 0.12);

  ctx.clearRect(0, 0, w, h);

  const halo = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.28);
  halo.addColorStop(0, isCyan ? "rgba(255, 255, 255, 0.10)" : "rgba(255,255,255,0.03)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2);
  ctx.fill();

  const sphereGrad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.1, cx, cy, R);
  sphereGrad.addColorStop(0, "#18181b");
  sphereGrad.addColorStop(0.65, "#09090b");
  sphereGrad.addColorStop(1, "#020203");
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Subtle 3D lat/lon graticule clipped inside sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 0.75;
  for (let lon = -150; lon <= 180; lon += 45) {
    ctx.beginPath();
    let started = false;
    for (let lat = -80; lat <= 80; lat += 10) {
      const p = projectPoint(latLonToVec(lat, lon), globe.yaw, globe.pitch, cx, cy, R);
      if (p.z < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }
  for (let lat = -45; lat <= 45; lat += 45) {
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 10) {
      const p = projectPoint(latLonToVec(lat, lon), globe.yaw, globe.pitch, cx, cy, R);
      if (p.z < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Clean sphere rim
  ctx.strokeStyle = isCyan ? "rgba(255, 255, 255, 0.45)" : (connected ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.16)");
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  // Real Earth dotted continents clipped inside sphere (monochrome white/silver, zero blue)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 1, 0, Math.PI * 2);
  ctx.clip();
  for (const pt of globe.landDots) {
    const p = projectPoint(pt, globe.yaw, globe.pitch, cx, cy, dotR);
    if (p.z < -0.02) continue;
    const depth = Math.max(0, Math.min(1, p.z));
    const alpha = 0.16 + Math.pow(depth, 0.75) * (isCyan ? 0.84 : 0.68);
    const sz = (1.0 + depth * 0.75) * (isCyan ? 1.15 : 1.0);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.fillRect(p.sx - sz * 0.5, p.sy - sz * 0.5, sz, sz);
  }
  ctx.restore();

  // Target beacon + country badge right on the globe when connected
  const activeCode = (currentState?.currentCountry || currentState?.country || "rand").toLowerCase();
  const activeCountry = getCountryMeta(activeCode);
  const pinLat = isCyan && typeof currentState?.currentLat === "number" ? currentState.currentLat : activeCountry.lat;
  const pinLon = isCyan && typeof currentState?.currentLon === "number" ? currentState.currentLon : activeCountry.lon;
  const dstP = projectPoint(latLonToVec(pinLat, pinLon), globe.yaw, globe.pitch, cx, cy, R);

  if (dstP.z > -0.25) {
    if (switching) {
      // Animated orbital sweep ring while switching
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -globe.pulse * 12;
      ctx.beginPath();
      ctx.arc(dstP.sx, dstP.sy, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const wave = (Math.sin(globe.pulse) + 1) * 0.5;
    const ringR = (connected ? 12.5 : 6) + wave * (switching ? 9 : 6.5);
    const ringAlpha = Math.max(0.12, 0.8 - (ringR - 6) / 18);

    ctx.strokeStyle = `rgba(255, 255, 255, ${connected || switching ? ringAlpha : 0.35})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(dstP.sx, dstP.sy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    if (connected) {
      // Dark halo behind circular flag badge so it pops cleanly over land dots
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.beginPath();
      ctx.arc(dstP.sx, dstP.sy, 11.5, 0, Math.PI * 2);
      ctx.fill();
      drawCircularCountryBadge(ctx, dstP.sx, dstP.sy, 10, activeCode);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(dstP.sx, dstP.sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  requestAnimationFrame(renderGlobe);
}

function sendBg(type, patch = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const t = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, error: "Background timeout" });
    }, 8000);
    chrome.runtime.sendMessage({ type, patch }, (resp) => {
      if (settled) return;
      settled = true;
      clearTimeout(t);
      const err = chrome.runtime.lastError;
      if (err) {
        resolve({ ok: false, error: err.message });
        return;
      }
      resolve(resp || { ok: false, error: "Empty response" });
    });
  });
}

function renderCountryList(filter = "") {
  const list = document.getElementById("countryList");
  const q = filter.trim().toLowerCase();
  const pool = (currentState?.pool || "resi").toLowerCase();
  const allowed = POOL_COUNTRIES[pool] || POOL_COUNTRIES.resi;
  const selected = (currentState?.country || "rand").toLowerCase();
  const selectedState = (currentState?.state || "").toLowerCase();
  const selectedCity = (currentState?.city || "").toLowerCase();

  list.innerHTML = "";

  if (drillCountry && pool !== "dc" && COUNTRY_STATES[drillCountry]) {
    const parentMeta = getCountryMeta(drillCountry);
    const backRow = document.createElement("div");
    backRow.className = "state-back-row";
    backRow.innerHTML = `<span>&larr;</span><span>${parentMeta.name} • ${drillCountry === "us" ? "States" : "Cities"}</span>`;
    backRow.addEventListener("click", () => {
      drillCountry = null;
      document.getElementById("countrySearch").value = "";
      renderCountryList("");
    });
    list.appendChild(backRow);

    const stateOptions = [{ type: "all", value: "", name: `All Locations (${parentMeta.code.toUpperCase()})`, code: "ALL" }, ...COUNTRY_STATES[drillCountry]];
    for (const st of stateOptions) {
      if (q && !st.name.toLowerCase().includes(q) && !st.value.includes(q)) continue;
      const isSelected = selected === drillCountry && (
        st.type === "all" ? (!selectedState && !selectedCity) :
        st.type === "city" ? selectedCity === st.value : selectedState === st.value
      );
      const item = document.createElement("div");
      item.className = `country-item${isSelected ? " selected" : ""}`;
      item.innerHTML = `
        <span class="country-left">
          <img class="country-flag" src="flags/${drillCountry}.svg" alt="" loading="lazy" />
          <span class="country-name">${st.name}</span>
        </span>
        <span class="country-code">${st.code || "ALL"}</span>
      `;
      item.addEventListener("click", async () => {
        focusGlobeOnCountry(drillCountry);
        const patch = st.type === "city"
          ? { country: drillCountry, state: "", city: st.value }
          : { country: drillCountry, state: st.value, city: "" };
        if (currentState?.connected || currentState?.unavailableCountry) {
          if (!currentState?.apiKey) {
            openSettingsWithHint("Enter your AfhamXProxies API key to connect.");
            return;
          }
          syncUI({ state: { ...currentState, ...patch, connected: true, switching: true, probing: true, unavailableCountry: "", suggestedCountry: "", currentIp: "" } });
          syncUI(await sendBg("CONNECT", patch));
        } else {
          syncUI(await sendBg("UPDATE_CONFIG", patch));
        }
      });
      list.appendChild(item);
    }
    return;
  }

  for (const code of allowed) {
    const c = getCountryMeta(code);
    if (q && !c.name.toLowerCase().includes(q) && !c.code.includes(q)) continue;
    const hasStates = pool !== "dc" && Boolean(COUNTRY_STATES[c.code]);
    const item = document.createElement("div");
    item.className = `country-item${c.code === selected ? " selected" : ""}`;
    const flagSrc = c.code === "rand" ? "icons/emblem.png" : `flags/${c.code}.svg`;
    item.innerHTML = `
      <span class="country-left">
        <img class="country-flag" src="${flagSrc}" alt="" loading="lazy" />
        <span class="country-name">${c.name}</span>
      </span>
      <span class="country-right">
        <span class="country-code">${c.code.toUpperCase()}</span>
        ${hasStates ? '<button type="button" class="state-btn" title="Select state">&rsaquo;</button>' : ""}
      </span>
    `;
    if (hasStates) {
      const stBtn = item.querySelector(".state-btn");
      stBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        drillCountry = c.code;
        document.getElementById("countrySearch").value = "";
        renderCountryList("");
      });
    }
    item.addEventListener("click", async () => {
      focusGlobeOnCountry(c.code);
      if (currentState?.connected || currentState?.unavailableCountry) {
        if (!currentState?.apiKey) {
          openSettingsWithHint("Enter your AfhamXProxies API key to connect.");
          return;
        }
        syncUI({ state: { ...currentState, country: c.code, state: "", city: "", connected: true, switching: true, probing: true, unavailableCountry: "", suggestedCountry: "", currentIp: "" } });
        const resp = await sendBg("CONNECT", { country: c.code, state: "", city: "" });
        syncUI(resp);
      } else {
        syncUI(await sendBg("UPDATE_CONFIG", { country: c.code, state: "", city: "" }));
      }
    });
    list.appendChild(item);
  }
}

function syncUI(resp) {
  if (resp && resp.poolCountries) {
    POOL_COUNTRIES = {
      ...POOL_COUNTRIES,
      dc: Array.isArray(resp.poolCountries.dc) && resp.poolCountries.dc.length > 0 ? resp.poolCountries.dc : POOL_COUNTRIES.dc
    };
  }
  if (!resp || !resp.state) {
    if (resp && resp.ok === false && resp.error && currentState) {
      currentState = { ...currentState, probing: false, switching: false, lastError: resp.error };
    } else {
      return;
    }
  } else {
    if (
      currentState &&
      typeof resp.state.stateSeq === "number" &&
      typeof currentState.stateSeq === "number" &&
      resp.state.stateSeq < currentState.stateSeq
    ) {
      return;
    }
    currentState = resp.state;
  }

  const root = document.getElementById("appRoot");
  root.classList.toggle("connected", Boolean(currentState.connected));

  document.getElementById("connectBtn").textContent = currentState.connected ? "Disconnect" : "Connect";

  const rotateBtn = document.getElementById("rotateBtn");
  const isBusy = Boolean(currentState.switching || currentState.probing);
  rotateBtn.disabled = isBusy;
  rotateBtn.textContent = currentState.switching ? "Switching..." : "Switch IP";

  if (currentState.pool === "dc") {
    drillCountry = null;
  }
  const activeRegionRaw = currentState.pool !== "dc" ? (currentState.state || currentState.city || "") : "";
  const activeStateText = activeRegionRaw ? ` (${activeRegionRaw.replace(/_/g, " ")})` : "";
  const geoLabel = document.getElementById("geoLabel");
  const ipValue = document.getElementById("ipValue");
  const ipSpeed = document.getElementById("ipSpeed");
  if (currentState.connected) {
    const cc = (currentState.currentCountry || currentState.country || "").toUpperCase();
    const countryName = (getCountryMeta(cc.toLowerCase()).name || cc || "Connected") + activeStateText;
    if (currentState.switching) {
      geoLabel.textContent = `Switching IP • ${countryName}...`;
      ipValue.textContent = "...";
      if (ipSpeed) ipSpeed.classList.add("hidden");
    } else if (currentState.probing) {
      geoLabel.textContent = `Connected • Checking ${countryName}...`;
      ipValue.textContent = "...";
      if (ipSpeed) ipSpeed.classList.add("hidden");
    } else if (currentState.unavailableCountry && !currentState.currentIp) {
      geoLabel.textContent = `${countryName} unavailable`;
      ipValue.textContent = "No active node";
      if (ipSpeed) ipSpeed.classList.add("hidden");
    } else {
      const citySuffix = currentState.currentCity ? ` • ${currentState.currentCity}` : "";
      geoLabel.textContent = `Connected • ${countryName}${citySuffix}`;
      ipValue.textContent = currentState.currentIp || "Active";
      if (ipSpeed) {
        const ms = Number(currentState.currentLatencyMs) || 0;
        if (ms > 0) {
          ipSpeed.textContent = ms < 600 ? `${ms} ms • Fast` : `${ms} ms`;
          ipSpeed.classList.remove("hidden");
        } else {
          ipSpeed.classList.add("hidden");
        }
      }
    }
  } else if (currentState.unavailableCountry && !currentState.currentIp) {
    const unavailName = getCountryMeta(currentState.unavailableCountry.toLowerCase()).name || currentState.unavailableCountry;
    geoLabel.textContent = `${unavailName} unavailable`;
    ipValue.textContent = "No active node";
    if (ipSpeed) ipSpeed.classList.add("hidden");
  } else {
    const sel = getCountryMeta(currentState.country || "rand");
    if (!currentState.apiKey) {
      geoLabel.textContent = "API key required";
    } else if (currentState.lastError) {
      geoLabel.textContent = currentState.lastError;
    } else {
      geoLabel.textContent = `Disconnected • ${sel.name}${activeStateText}`;
    }
    ipValue.textContent = "-";
    if (ipSpeed) ipSpeed.classList.add("hidden");
  }

  const banner = document.getElementById("suggestBanner");
  const suggestText = document.getElementById("suggestText");
  const suggestSwitchBtn = document.getElementById("suggestSwitchBtn");
  if (currentState.unavailableCountry && currentState.suggestedCountry && !isBusy) {
    const unavailName = getCountryMeta(currentState.unavailableCountry.toLowerCase()).name;
    const sugName = getCountryMeta(currentState.suggestedCountry.toLowerCase()).name;
    suggestText.textContent = currentState.pool === "dc"
      ? `No Datacenter node in ${unavailName}. Switch to ${sugName} instead?`
      : `No ${currentState.pool} node in ${unavailName}. Switch to ${sugName} instead?`;
    suggestSwitchBtn.textContent = `Switch to ${currentState.suggestedCountry.toUpperCase()}`;
    suggestSwitchBtn.dataset.country = currentState.suggestedCountry.toLowerCase();
    suggestSwitchBtn.classList.remove("hidden");
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }

  document.querySelectorAll("#poolSelector .tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.pool === currentState.pool);
    btn.disabled = isBusy;
  });

  const settingsHidden = document.getElementById("settingsView").classList.contains("hidden");
  if (settingsHidden) {
    document.getElementById("setHost").value = currentState.host || "direct.afhamxproxies.xyz";
    document.getElementById("setMode").value = currentState.mode || "sticky";
    document.getElementById("setHold").value = currentState.hold || "30m";
    document.getElementById("setState").value = currentState.state || "";
    document.getElementById("setCity").value = currentState.city || "";
    document.getElementById("setBypassList").value = currentState.bypassList || "";
    document.getElementById("setWebrtcBlock").checked = currentState.webrtcBlock !== false;
    document.getElementById("setAutoConnect").checked = Boolean(currentState.autoConnect);
    document.getElementById("setApiKey").value = currentState.apiKey || "";
  }

  focusGlobeOnCountry(currentState.currentCountry || currentState.country);
  renderCountryList(document.getElementById("countrySearch").value);
}

function openSettingsWithHint(msg) {
  document.getElementById("mainView").classList.add("hidden");
  document.getElementById("settingsView").classList.remove("hidden");
  const hint = document.getElementById("settingsHint");
  if (msg) {
    hint.textContent = msg;
    hint.classList.remove("hidden");
  } else {
    hint.classList.add("hidden");
  }
  document.getElementById("setApiKey").focus();
}

document.addEventListener("DOMContentLoaded", async () => {
  initGlobePoints();
  initGlobeInteraction();
  requestAnimationFrame(renderGlobe);

  const initResp = await sendBg("GET_STATE");
  syncUI(initResp);
  if (initResp?.state?.connected && !initResp?.state?.probing) {
    sendBg("REFRESH_IP");
  }
  sendBg("SYNC_POOLS").then((r) => syncUI(r));

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !currentState) return;
    const nextState = { ...currentState };
    for (const [k, ch] of Object.entries(changes)) {
      nextState[k] = ch.newValue;
    }
    syncUI({ state: nextState });
  });

  document.getElementById("connectBtn").addEventListener("click", async () => {
    if (currentState?.connected) {
      syncUI(await sendBg("DISCONNECT"));
    } else if (!String(currentState?.apiKey || "").trim()) {
      openSettingsWithHint("Enter your AfhamXProxies API key to connect.");
    } else {
      syncUI({ state: { ...(currentState || {}), connected: true, probing: true, switching: false, currentIp: "" } });
      syncUI(await sendBg("CONNECT"));
    }
  });

  document.getElementById("rotateBtn").addEventListener("click", async () => {
    if (!String(currentState?.apiKey || "").trim()) {
      openSettingsWithHint("Enter your AfhamXProxies API key to connect.");
      return;
    }
    syncUI({ state: { ...(currentState || {}), connected: true, probing: true, switching: true, currentIp: "" } });
    syncUI(await sendBg("ROTATE_IP"));
  });

  document.getElementById("suggestSwitchBtn").addEventListener("click", async (e) => {
    const targetCc = e.currentTarget.dataset.country;
    if (!targetCc) return;
    focusGlobeOnCountry(targetCc);
    syncUI({ state: { ...(currentState || {}), country: targetCc, state: "", city: "", connected: true, probing: true, switching: true, unavailableCountry: "", suggestedCountry: "", currentIp: "" } });
    syncUI(await sendBg("CONNECT", { country: targetCc, state: "", city: "" }));
  });

  document.getElementById("suggestCloseBtn").addEventListener("click", async () => {
    syncUI(await sendBg("DISMISS_SUGGESTION"));
  });

  document.getElementById("copyIpBtn").addEventListener("click", async () => {
    if (!currentState?.currentIp) return;
    try {
      await navigator.clipboard.writeText(currentState.currentIp);
      const label = document.getElementById("geoLabel");
      label.textContent = "Copied IP";
      setTimeout(() => { if (currentState) syncUI({ state: currentState }); }, 900);
    } catch (_) {}
  });

  document.querySelectorAll("#poolSelector .tab-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pool = btn.dataset.pool;
      if (currentState?.connected || currentState?.unavailableCountry) {
        syncUI({ state: { ...currentState, pool, connected: true, switching: true, probing: true, unavailableCountry: "", suggestedCountry: "", currentIp: "" } });
        syncUI(await sendBg("CONNECT", { pool }));
      } else {
        syncUI(await sendBg("UPDATE_CONFIG", { pool }));
      }
    });
  });

  document.getElementById("countrySearch").addEventListener("input", (e) => {
    renderCountryList(e.target.value);
  });

  document.getElementById("settingsBtn").addEventListener("click", () => {
    document.getElementById("settingsHint").classList.add("hidden");
    document.getElementById("mainView").classList.add("hidden");
    document.getElementById("settingsView").classList.remove("hidden");
  });

  document.getElementById("backBtn").addEventListener("click", () => {
    document.getElementById("settingsHint").classList.add("hidden");
    document.getElementById("settingsView").classList.add("hidden");
    document.getElementById("mainView").classList.remove("hidden");
  });

  document.getElementById("toggleKeyBtn").addEventListener("click", () => {
    const inp = document.getElementById("setApiKey");
    const btn = document.getElementById("toggleKeyBtn");
    inp.type = inp.type === "password" ? "text" : "password";
    btn.textContent = inp.type === "password" ? "Show" : "Hide";
  });

  document.getElementById("copyProxyBtn").addEventListener("click", async () => {
    const resp = await sendBg("GET_STATE");
    const s = resp?.state || currentState;
    if (!s) return;
    const h = s.activeHost || s.host || "direct.afhamxproxies.xyz";
    const p = s.activePort || s.port || 14700;
    const u = resp?.username || "";
    const k = s.apiKey || "";
    await navigator.clipboard.writeText(`${h}:${p}:${u}:${k}`);
    const btn = document.getElementById("copyProxyBtn");
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = "Copy Proxy"; }, 1100);
  });

  document.getElementById("saveSettingsBtn").addEventListener("click", async () => {
    const host = document.getElementById("setHost").value;
    const mode = document.getElementById("setMode").value;
    const hold = document.getElementById("setHold").value;
    const state = document.getElementById("setState").value.trim();
    const city = document.getElementById("setCity").value.trim();
    const bypassList = document.getElementById("setBypassList").value.trim();
    const webrtcBlock = document.getElementById("setWebrtcBlock").checked;
    const autoConnect = document.getElementById("setAutoConnect").checked;
    const apiKey = document.getElementById("setApiKey").value.trim();
    syncUI(await sendBg("UPDATE_CONFIG", { host, mode, hold, state, city, bypassList, webrtcBlock, autoConnect, apiKey }));
    document.getElementById("settingsHint").classList.add("hidden");
    document.getElementById("settingsView").classList.add("hidden");
    document.getElementById("mainView").classList.remove("hidden");
  });
});
