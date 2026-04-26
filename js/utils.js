// ══════════════════════════════════════════════════════
const darkSchemes = [
  "cs-d0",
  "cs-d1",
  "cs-d2",
  "cs-d3",
  "cs-d4",
  "cs-d5",
  "cs-d6",
  "cs-d7",
  "cs-d8",
  "cs-d9",
  "cs-d10",
  "cs-d11",
  "cs-d12",
];
const lightSchemes = [
  "cs-l0",
  "cs-l1",
  "cs-l2",
  "cs-l3",
  "cs-l4",
  "cs-l5",
  "cs-l6",
  "cs-l7",
];
let csHistDark = [],
  csHistLight = [];
function pickScheme(isDark) {
  let pool = isDark ? darkSchemes : lightSchemes;
  let hist = isDark ? csHistDark : csHistLight;
  let avail = pool.filter(function (c) {
    return hist.slice(-7).indexOf(c) === -1;
  });
  if (!avail.length) avail = pool.slice();
  let pick = avail[Math.floor(Math.random() * avail.length)];
  hist.push(pick);
  if (hist.length > 20) hist.shift();
  return pick;
}

// ══════════════════════════════════════════════════════
//  DATE / TIME

// ══════════════════════════════════════════════════════
function todayStr() {
  return new Date().toISOString().split("T")[0];
}
function isExpired(end) {
  return end && end < todayStr();
}
function daysLeft(end) {
  if (!end) return null;
  return Math.ceil((new Date(end) - new Date(todayStr())) / 86400000);
}
function fmtDate(d) {
  if (!d) return "—";
  let p = d.split("-");
  return p[1] + "/" + p[2] + "/" + p[0].slice(2);
}
function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ══════════════════════════════════════════════════════
//  GEOLOCATION

// ══════════════════════════════════════════════════════
function requestGeo() {
  if (!navigator.geolocation) {
    showToast("⚠️", "Geolocation not supported.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      userLat = pos.coords.latitude;
      userLon = pos.coords.longitude;
      let badge = document.getElementById("geoBadge");
      badge.textContent = "ON";
      badge.style.color = "#39ff14";
      badge.style.borderColor = "#39ff14";
      showToast("📍", "Location detected!");
      sortListings("geo", document.getElementById("sortGeo"));
    },
    function () {
      showToast("⚠️", "Location access denied.");
    },
  );
}
function geoScore(p) {
  if (userLat === null) return 0;
  let ph = [
    "manila",
    "pasay",
    "makati",
    "taguig",
    "quezon",
    "pasig",
    "marikina",
    "las piñas",
    "paranaque",
    "caloocan",
    "antipolo",
    "cavite",
    "laguna",
    "batangas",
    "pampanga",
    "cebu",
    "davao",
    "philippines",
    "ph",
  ];
  let loc = (p.location || "").toLowerCase();
  for (let i = 0; i < ph.length; i++) {
    if (loc.indexOf(ph[i]) >= 0) return 2;
  }
  return 0;
}

// ══════════════════════════════════════════════════════
let toastT;
function showToast(icon, msg) {
  clearTimeout(toastT);
  document.getElementById("toastIcon").textContent = icon;
  document.getElementById("toastMsg").textContent = msg;
  let t = document.getElementById("toast");
  t.classList.add("show");
  toastT = setTimeout(function () {
    t.classList.remove("show");
  }, 3500);
}

// Close on backdrop click
[
  "promoModal",
  "uploadModal",
  "adminModal",
  "adminLoginModal",
  "walletModal",
  "membershipModal",
].forEach(function (id) {
  document.getElementById(id).addEventListener("click", function (e) {
    if (e.target === this) this.classList.remove("open");
  });
});
