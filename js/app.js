// ══════════════════════════════════════════════════════
const NOB_LABELS = {
  retail: "🛒 Retail",
  food: "🍔 Food & Beverage",
  gadgets: "📱 Gadgets & Electronics",
  apparels: "👗 Apparels & Fashion",
  vouchers: "🎟️ Vouchers",
  accommodations: "🏨 Accommodations",
  real_estate: "🏠 Real Estate",
  automobiles: "🚗 Automobiles",
  car_parts: "🔧 Car Parts",
  kids: "👶 Kids",
  toys: "🧸 Toys & Games",
  nfts: "🪙 NFTs",
  artworks: "🎨 Artworks",
  home: "🏡 Home & Living",
  appliances: "🏷️ Appliances",
  games: "🎮 Games",
  spa: "💆 Spa & Wellness",
  garden: "🌿 Garden",
  miscellaneous: "📦 Miscellaneous",
};

// ══════════════════════════════════════════════════════
let promos = [];
let bannerImages = [];
let announcements = [
  {
    text: "Welcome to <strong>DealStreets</strong>! List your promos and reach thousands of deal hunters.",
    date: "Pinned",
  },
  {
    text: "🎉 Tier 2 members get ticker tape + banner image slots!",
    date: "Today",
  },
];
let instructions = [
  {
    title: "1. List Your Promo",
    text: "Fill in all deal details — name, dates, discount, items, location.",
  },
  {
    title: "2. Tier 1 — Basic",
    text: "Text listing appears in the main table. Expires on end date.",
  },
  {
    title: "3. Tier 2 — Featured",
    text: "Scrolls on ticker tape + banner image slot included.",
  },
  {
    title: "4. Auto-Expiry",
    text: "Expired promos are auto-removed. Keep your dates accurate!",
  },
  {
    title: "5. Sort & Search",
    text: "Sort by location, discount, end date, items, or your location.",
  },
  {
    title: "6. Nature of Business",
    text: "Select your business type when listing — helps visitors find you faster.",
  },
];
let bannedNames = [];
let currentTier = 1;
let ownerSelected = null;
let pendingBannerFile = null;
let currentSort = "default";
let currentSearch = "";
let currentNobFilter = "";
let userLat = null,
  userLon = null;
const ADMIN_USER = "Metapiziks";
let ADMIN_PASS = "tz29cFey5qSECYZwfvczPfj8NNTpKPgTvKVg";
let adminLoggedIn = false;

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
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
function updateClock() {
  let n = new Date();
  document.getElementById("dtTime").textContent = [
    n.getHours(),
    n.getMinutes(),
    n.getSeconds(),
  ]
    .map(function (x) {
      return String(x).padStart(2, "0");
    })
    .join(":");
  document.getElementById("dtDate").textContent =
    DAYS[n.getDay()] +
    ", " +
    MONTHS[n.getMonth()] +
    " " +
    n.getDate() +
    ", " +
    n.getFullYear();
  document.getElementById("dtTz").textContent =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Local Time";
}
setInterval(updateClock, 1000);
updateClock();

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
//  PURGE

// ══════════════════════════════════════════════════════
function purgeExpired() {
  let before = promos.length;
  promos = promos.filter(function (p) {
    return !isExpired(p.end);
  });
  bannerImages = bannerImages.filter(function (img) {
    if (!img.linkedPromo) return true;
    return promos.some(function (p) {
      return (
        p.promo === img.linkedPromo &&
        (!img.linkedMerchant || p.name === img.linkedMerchant)
      );
    });
  });
  let removed = before - promos.length;
  renderAll();
  buildTicker();
  buildBanner();
  showToast(
    "🗑️",
    removed > 0
      ? removed + " expired listing(s) removed."
      : "No expired listings found.",
  );
}

// ══════════════════════════════════════════════════════
//  RENDER TABLE

// ══════════════════════════════════════════════════════
function getFiltered() {
  let list = promos.filter(function (p) {
    return !p.banned && !isExpired(p.end);
  });
  if (currentSearch) {
    let q = currentSearch.toLowerCase();
    list = list.filter(function (p) {
      return (
        (p.name + p.promo + p.items + p.location + p.desc)
          .toLowerCase()
          .indexOf(q) >= 0
      );
    });
  }
  if (currentNobFilter) {
    list = list.filter(function (p) {
      return p.nob === currentNobFilter;
    });
  }
  if (currentSort === "geo") {
    list.sort(function (a, b) {
      return geoScore(b) - geoScore(a);
    });
  } else if (currentSort === "location") {
    list.sort(function (a, b) {
      return a.location.localeCompare(b.location);
    });
  } else if (currentSort === "discount") {
    list.sort(function (a, b) {
      return (parseFloat(b.discount) || 0) - (parseFloat(a.discount) || 0);
    });
  } else if (currentSort === "enddate") {
    list.sort(function (a, b) {
      if (!a.end) return 1;
      if (!b.end) return -1;
      return a.end.localeCompare(b.end);
    });
  } else if (currentSort === "items") {
    list.sort(function (a, b) {
      return a.items.localeCompare(b.items);
    });
  }
  return list;
}

function renderAll() {
  promos = promos.filter(function (p) {
    return !isExpired(p.end);
  });
  let list = getFiltered();
  let active = promos.filter(function (p) {
    return !p.banned;
  }).length;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("totalCount").textContent = promos.length;
  let emptyState = document.getElementById("emptyState");
  let tbody = document.getElementById("promoBody");
  if (list.length === 0) {
    tbody.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";
  csHistDark = [];
  csHistLight = [];
  tbody.innerHTML = list
    .map(function (p, i) {
      let isDark = i % 2 === 0;
      let cs = pickScheme(isDark);
      let dl = daysLeft(p.end);
      let urgency = "";
      if (dl !== null && dl <= 3 && dl >= 0)
        urgency = '<span class="exp-badge">' + dl + "d left</span>";
      let verified = p.ownsProduct
        ? '<span class="verified-icon">✅ Verified Owner</span>'
        : "";
      let tierMark =
        p.tier === 2
          ? ' <span style="font-size:.75rem;color:let(--accent);">🥇</span>'
          : "";
      let linkCell = p.link
        ? '<a class="promo-link" href="' +
          esc(p.link) +
          '" target="_blank" rel="noopener">🔗 Visit</a>'
        : "—";
      return (
        '<tr class="' +
        cs +
        '"><td><div class="row-num">' +
        (i + 1) +
        "</div></td>" +
        "<td><strong>" +
        esc(p.name) +
        "</strong>" +
        tierMark +
        verified +
        "</td>" +
        "<td>" +
        esc(p.promo) +
        "</td>" +
        "<td>" +
        fmtDate(p.start) +
        "</td>" +
        "<td>" +
        fmtDate(p.end) +
        urgency +
        "</td>" +
        '<td><span class="disc-badge">' +
        esc(p.discount) +
        "</span></td>" +
        "<td>" +
        esc(p.items) +
        "</td>" +
        "<td>📍 " +
        esc(p.location) +
        "</td>" +
        "<td>" +
        linkCell +
        "</td>" +
        "<td>" +
        esc(p.desc || "—") +
        "</td></tr>"
      );
    })
    .join("");
}

// ══════════════════════════════════════════════════════
//  TICKER — location-based, all tiers

// ══════════════════════════════════════════════════════
function buildTicker() {
  let active = promos.filter(function (p) {
    return !isExpired(p.end) && !p.banned;
  });
  let track = document.getElementById("tickerTrack");
  // Group by location, sort by count desc
  let locCount = {};
  active.forEach(function (p) {
    let l = (p.location || "").trim();
    locCount[l] = (locCount[l] || 0) + 1;
  });
  let locOrder = Object.keys(locCount).sort(function (a, b) {
    return locCount[b] - locCount[a];
  });
  let ordered = [];
  locOrder.forEach(function (loc) {
    active
      .filter(function (p) {
        return p.location.trim() === loc;
      })
      .forEach(function (p) {
        ordered.push(p);
      });
  });

  let annItems = announcements.map(function (a) {
    return (
      '<span class="ticker-ann"> 📢 ' +
      a.text.replace(/<[^>]+>/g, "") +
      " </span>"
    );
  });
  let warnItem =
    '<span class="ticker-warn"> ⚠ WARNING!!! Members posting false promos and deals will be BANNED!!! </span>';
  let adItems = ordered.map(function (p) {
    let m = p.tier === 2 ? "🥇 " : "";
    return (
      '<span class="ticker-ad"> ' +
      m +
      '<span class="ti-name">' +
      esc(p.name) +
      "</span> — " +
      esc(p.promo) +
      " " +
      esc(p.discount) +
      " 📍 " +
      esc(p.location) +
      " </span>"
    );
  });

  if (ordered.length === 0 && announcements.length === 0) {
    track.innerHTML =
      '<span class="ticker-empty">No active listings yet!</span>';
    return;
  }
  let combined = [];
  annItems.forEach(function (a) {
    combined.push(a);
  });
  for (let i = 0; i < adItems.length; i++) {
    combined.push(adItems[i]);
    if ((i + 1) % 15 === 0) combined.push(warnItem);
  }
  if (adItems.length === 0) combined.push(warnItem);
  let html = combined.join("");
  track.innerHTML = html + html;
  let speed = Math.max(10, (track.textContent.length / 2) * 0.067);
  track.style.animationDuration = speed + "s";
}

// Hourly announcement sync
function scheduleHourly() {
  let now = new Date();
  let msToNext = (3600 - (now.getMinutes() * 60 + now.getSeconds())) * 1000;
  setTimeout(function () {
    buildTicker();
    setInterval(buildTicker, 3600000);
  }, msToNext);
}
scheduleHourly();

// ══════════════════════════════════════════════════════
//  BANNER (18 seconds)

// ══════════════════════════════════════════════════════
let currentSlide = 0,
  slideInterval = null,
  SLIDE_MS = 7000;
function buildBanner() {
  let section = document.getElementById("bannerSection");
  section
    .querySelectorAll(".banner-slide:not(#defaultSlide)")
    .forEach(function (s) {
      s.remove();
    });
  let dotsEl = document.getElementById("bannerDots");
  dotsEl.innerHTML = "";
  clearInterval(slideInterval);
  document.getElementById("bannerTimer").style.width = "0";
  let def = document.getElementById("defaultSlide");
  if (bannerImages.length === 0) {
    def.classList.add("active");
    return;
  }
  def.classList.remove("active");
  bannerImages.forEach(function (img, i) {
    let slide = document.createElement("div");
    slide.className = "banner-slide" + (i === 0 ? " active" : "");
    let el = document.createElement("img");
    el.src = img.src;
    el.alt = img.name || "Banner";
    slide.appendChild(el);
    section.insertBefore(slide, dotsEl);
    if (bannerImages.length > 1) {
      let dot = document.createElement("div");
      dot.className = "bdot" + (i === 0 ? " active" : "");
      dot.addEventListener(
        "click",
        (function (idx) {
          return function () {
            goToSlide(idx);
          };
        })(i),
      );
      dotsEl.appendChild(dot);
    }
  });
  currentSlide = 0;
  if (bannerImages.length > 1) {
    resetBannerTimer();
    slideInterval = setInterval(function () {
      goToSlide(currentSlide + 1);
    }, SLIDE_MS);
  }
}
function goToSlide(n) {
  let slides = document.querySelectorAll(
    "#bannerSection .banner-slide:not(#defaultSlide)",
  );
  let dots = document.querySelectorAll(".bdot");
  if (slides[currentSlide]) slides[currentSlide].classList.remove("active");
  if (dots[currentSlide]) dots[currentSlide].classList.remove("active");
  currentSlide =
    ((n % bannerImages.length) + bannerImages.length) % bannerImages.length;
  if (slides[currentSlide]) slides[currentSlide].classList.add("active");
  if (dots[currentSlide]) dots[currentSlide].classList.add("active");
  resetBannerTimer();
}
function resetBannerTimer() {
  let bar = document.getElementById("bannerTimer");
  bar.style.transition = "none";
  bar.style.width = "0%";
  bar.offsetWidth;
  bar.style.transition = "width " + SLIDE_MS + "ms linear";
  bar.style.width = "100%";
}

// ══════════════════════════════════════════════════════
//  SORT & FILTER

// ══════════════════════════════════════════════════════
function sortListings(type, btn) {
  if (type === "geo" && userLat === null) {
    requestGeo();
    return;
  }
  currentSort = type;
  document.querySelectorAll(".sort-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  if (btn) btn.classList.add("active");
  renderAll();
}
function filterListings() {
  currentSearch = document.getElementById("searchBox").value.trim();
  currentNobFilter = document.getElementById("nobFilter").value;
  // Show active filter tag
  let tag = document.getElementById("activeNobTag");
  if (currentNobFilter) {
    tag.style.display = "";
    tag.innerHTML =
      '<span class="active-filter-tag">' +
      esc(NOB_LABELS[currentNobFilter] || currentNobFilter) +
      ' <button onclick="clearNobFilter()" title="Clear filter">×</button></span>';
  } else {
    tag.style.display = "none";
  }
  renderAll();
}
function clearNobFilter() {
  document.getElementById("nobFilter").value = "";
  filterListings();
}

// ══════════════════════════════════════════════════════
//  ADD PROMO

// ══════════════════════════════════════════════════════
function openPromoModal() {
  // Gate: must have wallet connected with at least Tier 1
  if (!walletAddress || walletTier === 0) {
    showToast("🚫", "Connect wallet + own a membership NFT to list promos.");
    openWalletModal();
    return;
  }
  document.getElementById("f-start").value = todayStr();
  document.getElementById("f-end").value = "";
  [
    "f-name",
    "f-promo",
    "f-discount",
    "f-items",
    "f-location",
    "f-link",
    "f-desc",
  ].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("f-nob").value = "";
  selectTier(walletTier >= 2 ? currentTier : 1);
  ownerSelected = null;
  // Disable tier 2 option if wallet only has tier 1
  let t2o = document.getElementById("tier2Opt");
  if (walletTier < 2) {
    t2o.style.opacity = ".4";
    t2o.style.pointerEvents = "none";
    t2o.title = "Requires Tier 2 NFT";
  } else {
    t2o.style.opacity = "";
    t2o.style.pointerEvents = "";
    t2o.title = "";
  }
  ownerSelected = null;
  document.getElementById("ownerYes").classList.remove("selected");
  document.getElementById("ownerNo").classList.remove("selected");
  document.getElementById("promoModal").classList.add("open");
}
function closePromoModal() {
  document.getElementById("promoModal").classList.remove("open");
}
function selectTier(t) {
  currentTier = t;
  document.getElementById("tier1Opt").classList.toggle("selected", t === 1);
  document.getElementById("tier2Opt").classList.toggle("selected", t === 2);
}
function selectOwner(val) {
  ownerSelected = val;
  document
    .getElementById("ownerYes")
    .classList.toggle("selected", val === true);
  document
    .getElementById("ownerNo")
    .classList.toggle("selected", val === false);
}
function submitPromo() {
  let name = document.getElementById("f-name").value.trim();
  let promo = document.getElementById("f-promo").value.trim();
  let start = document.getElementById("f-start").value;
  let end = document.getElementById("f-end").value;
  let discount = document.getElementById("f-discount").value.trim();
  let items = document.getElementById("f-items").value.trim();
  let location = document.getElementById("f-location").value.trim();
  let link = document.getElementById("f-link").value.trim();
  let desc = document.getElementById("f-desc").value.trim();
  let nob = document.getElementById("f-nob").value;
  if (!name || !promo || !start || !end || !discount || !items || !location) {
    showToast("⚠️", "Fill in all required fields.");
    return;
  }
  if (end < start) {
    showToast("⚠️", "End date must be after start date.");
    return;
  }
  if (!nob) {
    showToast("⚠️", "Please select a Nature of Business.");
    return;
  }
  if (bannedNames.indexOf(name.toLowerCase()) >= 0) {
    showToast("🚫", "This merchant is banned from DealStreets.");
    return;
  }
  promos.unshift({
    id: Date.now(),
    name: name,
    promo: promo,
    start: start,
    end: end,
    discount: discount,
    items: items,
    location: location,
    link: link,
    desc: desc,
    tier: walletTier >= 2 ? currentTier : 1,
    ownsProduct: ownerSelected === true,
    banned: false,
    nob: nob,
    wallet: walletAddress,
  });
  renderAll();
  buildTicker();
  closePromoModal();
  showToast(
    "✅",
    "Promo listed" + (currentTier === 2 ? " as Featured 🥇" : "") + "!",
  );
}

// ══════════════════════════════════════════════════════
//  BANNER UPLOAD

// ══════════════════════════════════════════════════════
function openUploadModal() {
  if (walletTier < 2) {
    showToast("🚫", "Tier 2 membership required to submit banner images.");
    openWalletModal();
    return;
  }
  document.getElementById("uploadModal").classList.add("open");
  document.getElementById("uploadSubmitBtn").disabled = true;
  document.getElementById("dropFileName").textContent = "";
  document.getElementById("bannerFileInput").value = "";
  document.getElementById("f-bannerPromo").value = "";
  document.getElementById("f-bannerMerchant").value = "";
  let vm = document.getElementById("bannerValidMsg");
  vm.style.display = "none";
  vm.textContent = "";
  pendingBannerFile = null;
}
function closeUploadModal() {
  document.getElementById("uploadModal").classList.remove("open");
}
function handleBannerFile(e) {
  let file = e.target.files[0];
  if (!file) return;
  if (file.size > 500 * 1024 * 1024) {
    showToast("❌", "File too large. Max allowed size is 500 MB.");
    return;
  }
  pendingBannerFile = file;
  document.getElementById("dropFileName").textContent = "📎 " + file.name;
  validateBannerFields();
}
function validateBannerFields() {
  let merchant = (
    document.getElementById("f-bannerMerchant").value || ""
  ).trim();
  let promoTitle = (
    document.getElementById("f-bannerPromo").value || ""
  ).trim();
  let vm = document.getElementById("bannerValidMsg");
  let btn = document.getElementById("uploadSubmitBtn");
  if (!pendingBannerFile) {
    btn.disabled = true;
    vm.style.display = "none";
    return;
  }
  if (!merchant || !promoTitle) {
    btn.disabled = true;
    vm.style.display = "none";
    return;
  }
  // Find a matching active promo by merchant name + promo title (case-insensitive)
  let match = promos.find(function (p) {
    return (
      !p.banned &&
      !isExpired(p.end) &&
      p.name.trim().toLowerCase() === merchant.toLowerCase() &&
      p.promo.trim().toLowerCase() === promoTitle.toLowerCase()
    );
  });
  if (match) {
    vm.style.display = "block";
    vm.style.background = "#0a2a0a";
    vm.style.color = "#39ff14";
    vm.style.border = "1px solid #39ff14";
    vm.textContent =
      '✅ Matched: "' +
      match.promo +
      '" by ' +
      match.name +
      ". Ready to upload!";
    btn.disabled = false;
  } else {
    vm.style.display = "block";
    vm.style.background = "#2a0a0a";
    vm.style.color = "#ff8888";
    vm.style.border = "1px solid #ff4444";
    vm.textContent =
      "❌ No active listing found matching that merchant name and promo title. Check your spelling.";
    btn.disabled = true;
  }
}
function submitBannerImage() {
  if (!pendingBannerFile) return;
  let merchant = (
    document.getElementById("f-bannerMerchant").value || ""
  ).trim();
  let promoTitle = (
    document.getElementById("f-bannerPromo").value || ""
  ).trim();
  // Final safety re-check
  let match = promos.find(function (p) {
    return (
      !p.banned &&
      !isExpired(p.end) &&
      p.name.trim().toLowerCase() === merchant.toLowerCase() &&
      p.promo.trim().toLowerCase() === promoTitle.toLowerCase()
    );
  });
  if (!match) {
    showToast("❌", "No matching active listing found. Cannot upload.");
    return;
  }
  let reader = new FileReader();
  reader.onload = function (e) {
    bannerImages.push({
      src: e.target.result,
      name: pendingBannerFile.name,
      linkedPromo: match.promo,
      linkedMerchant: match.name,
    });
    buildBanner();
    closeUploadModal();
    renderAdminImages();
    showToast("🖼️", 'Banner image added for "' + match.promo + '"!');
  };
  reader.readAsDataURL(pendingBannerFile);
}
let dz = document.getElementById("dropZone");
dz.addEventListener("dragover", function (e) {
  e.preventDefault();
  dz.classList.add("dragover");
});
dz.addEventListener("dragleave", function () {
  dz.classList.remove("dragover");
});
dz.addEventListener("drop", function (e) {
  e.preventDefault();
  dz.classList.remove("dragover");
  let f = e.dataTransfer.files[0];
  if (f) handleBannerFile({ target: { files: [f] } });
});

// ══════════════════════════════════════════════════════
function openAdminGate(tab) {
  if (adminLoggedIn) {
    openAdminModal(tab);
  } else {
    document.getElementById("loginUser").value = "";
    document.getElementById("loginPass").value = "";
    document.getElementById("loginError").classList.remove("show");
    document.getElementById("adminLoginModal").classList.add("open");
    setTimeout(function () {
      document.getElementById("loginUser").focus();
    }, 120);
  }
}
function closeLoginModal() {
  document.getElementById("adminLoginModal").classList.remove("open");
}
function doAdminLogin() {
  let u = document.getElementById("loginUser").value.trim();
  let p = document.getElementById("loginPass").value;
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    adminLoggedIn = true;
    closeLoginModal();
    openAdminModal();
    showToast("🔓", "Welcome, " + ADMIN_USER + "!");
  } else {
    document.getElementById("loginError").classList.add("show");
    document.getElementById("loginPass").value = "";
    document.getElementById("loginPass").focus();
  }
}
function adminLogout() {
  adminLoggedIn = false;
  closeAdminModal();
  showToast("🔒", "Logged out.");
}
function checkPwStrength() {
  let pw = document.getElementById("pw-new").value;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 14) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  let bar = document.getElementById("pwBar");
  bar.style.width = Math.min(100, score * 20) + "%";
  bar.style.background = [
    "#e63946",
    "#e63946",
    "#ff9500",
    "#f0c040",
    "#39ff14",
  ][Math.min(score, 4)];
}
function changePassword() {
  let cur = document.getElementById("pw-current").value;
  let nw = document.getElementById("pw-new").value;
  let conf = document.getElementById("pw-confirm").value;
  let errEl = document.getElementById("pwError");
  errEl.classList.remove("show");
  if (cur !== ADMIN_PASS) {
    errEl.textContent = "❌ Current password is incorrect.";
    errEl.classList.add("show");
    return;
  }
  if (nw.length < 8) {
    errEl.textContent = "❌ New password must be at least 8 characters.";
    errEl.classList.add("show");
    return;
  }
  if (nw !== conf) {
    errEl.textContent = "❌ New passwords do not match.";
    errEl.classList.add("show");
    return;
  }
  ADMIN_PASS = nw;
  ["pw-current", "pw-new", "pw-confirm"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("pwBar").style.width = "0";
  showToast("✅", "Password updated!");
}

// ══════════════════════════════════════════════════════
function openAdminModal(tab) {
  document.getElementById("adminModal").classList.add("open");
  document.querySelectorAll(".admin-tab").forEach(function (t) {
    t.classList.remove("active");
  });
  document.querySelectorAll(".admin-pane").forEach(function (p) {
    p.classList.remove("active");
  });
  document.querySelector(".admin-tab").classList.add("active");
  document.getElementById("pane-ann").classList.add("active");
  renderAdminPanels();
  if (tab) {
    let el = document.querySelector(".admin-tab[onclick*=\"'" + tab + "'\"]");
    if (el) switchAdminTab(tab, el);
  }
}
function closeAdminModal() {
  document.getElementById("adminModal").classList.remove("open");
}
function switchAdminTab(tab, btn) {
  document.querySelectorAll(".admin-tab").forEach(function (t) {
    t.classList.remove("active");
  });
  document.querySelectorAll(".admin-pane").forEach(function (p) {
    p.classList.remove("active");
  });
  if (btn) btn.classList.add("active");
  document.getElementById("pane-" + tab).classList.add("active");
  renderAdminPanels();
}
function saveAdsense() {
  showToast(
    "✅",
    "AdSense config saved! Remember to update the HTML source with your actual ad unit tags when going live.",
  );
}
function renderAdminPanels() {
  populateNFTPane();
  renderAdminImages();
  renderEnrolledLists();
  let annEl = document.getElementById("adminAnnList");
  if (annEl)
    annEl.innerHTML =
      announcements.length === 0
        ? '<div style="color:let(--muted);font-size:.8rem;">No announcements.</div>'
        : announcements
            .map(function (a, i) {
              return (
                '<div class="ann-entry"><span>' +
                a.text.replace(/<[^>]+>/g, "") +
                '</span><div class="ann-actions"><button class="ann-del" onclick="deleteAnn(' +
                i +
                ')">✕</button></div></div>'
              );
            })
            .join("");
  let instEl = document.getElementById("adminInstList");
  if (instEl)
    instEl.innerHTML =
      instructions.length === 0
        ? '<div style="color:let(--muted);font-size:.8rem;">No instructions.</div>'
        : instructions
            .map(function (a, i) {
              return (
                '<div class="ann-entry" id="adminInst' +
                i +
                '">' +
                '<div style="flex:1;">' +
                '<div style="font-size:.8rem;"><b>' +
                esc(a.title) +
                '</b> — <span id="adminInstTxt' +
                i +
                '">' +
                esc(a.text) +
                "</span></div>" +
                '<div id="adminInstEdit' +
                i +
                '" style="display:none;margin-top:.4rem;">' +
                '<input type="text" id="editInstTitle' +
                i +
                '" value="' +
                esc(a.title) +
                '" style="width:100%;font-size:.78rem;margin-bottom:.3rem;"/>' +
                '<textarea id="editInstText' +
                i +
                '" rows="2" style="width:100%;font-size:.78rem;">' +
                esc(a.text) +
                "</textarea>" +
                '<div style="display:flex;gap:.35rem;margin-top:.3rem;">' +
                '<button class="btn btn-accent btn-sm" style="font-size:.7rem;" onclick="saveInstEdit(' +
                i +
                ')">Save</button>' +
                '<button class="btn btn-cancel btn-sm" style="font-size:.7rem;" onclick="cancelInstEdit(' +
                i +
                ')">Cancel</button>' +
                "</div></div>" +
                "</div>" +
                '<div class="ann-actions">' +
                '<button class="ann-del" onclick="editInst(' +
                i +
                ')" title="Edit" style="color:let(--accent);">✏️</button>' +
                '<button class="ann-del" onclick="deleteInst(' +
                i +
                ')">✕</button>' +
                "</div></div>"
              );
            })
            .join("");
  let listEl = document.getElementById("adminListingsList");
  if (listEl) {
    if (promos.length === 0) {
      listEl.innerHTML =
        '<div style="color:let(--muted);font-size:.8rem;">No listings.</div>';
    } else {
      listEl.innerHTML = promos
        .map(function (p, i) {
          let bannedTag = p.banned
            ? '<span style="color:#f88;font-size:.7rem;"> [BANNED]</span>'
            : "";
          let nobLabel = p.nob
            ? ' <span style="color:let(--muted);font-size:.7rem;">' +
              esc(NOB_LABELS[p.nob] || p.nob) +
              "</span>"
            : "";
          return (
            '<div class="ann-entry">' +
            "<span>" +
            esc(p.name) +
            " — " +
            esc(p.promo) +
            bannedTag +
            nobLabel +
            "</span>" +
            '<div class="ann-actions">' +
            '<button class="btn-ban' +
            (p.banned ? " banned" : "") +
            '" onclick="toggleBan(' +
            i +
            ')">' +
            (p.banned ? "Unban" : "🚫 Ban") +
            "</button>" +
            '<button class="ann-del" onclick="deleteListing(' +
            i +
            ')">✕</button>' +
            "</div></div>"
          );
        })
        .join("");
    }
  }
}
function addAnnouncement() {
  let t = document.getElementById("newAnnText").value.trim();
  if (!t) return;
  announcements.push({ text: t, date: "Just now" });
  document.getElementById("newAnnText").value = "";
  renderSidePanels();
  renderAdminPanels();
  buildTicker();
  showToast("📢", "Announcement added!");
}
function deleteAnn(i) {
  announcements.splice(i, 1);
  renderSidePanels();
  renderAdminPanels();
  buildTicker();
}
function addInstruction() {
  let title = document.getElementById("newInstTitle").value.trim();
  let text = document.getElementById("newInstText").value.trim();
  if (!title || !text) return;
  instructions.push({ title: title, text: text });
  document.getElementById("newInstTitle").value = "";
  document.getElementById("newInstText").value = "";
  renderSidePanels();
  renderAdminPanels();
  showToast("📋", "Instruction added!");
}
function editInst(i) {
  let editDiv = document.getElementById("adminInstEdit" + i);
  let txtSpan = document.getElementById("adminInstTxt" + i);
  if (!editDiv) return;
  editDiv.style.display = "block";
  if (txtSpan) txtSpan.style.display = "none";
}
function cancelInstEdit(i) {
  let editDiv = document.getElementById("adminInstEdit" + i);
  let txtSpan = document.getElementById("adminInstTxt" + i);
  if (editDiv) editDiv.style.display = "none";
  if (txtSpan) txtSpan.style.display = "";
}
function saveInstEdit(i) {
  let newTitle = (
    document.getElementById("editInstTitle" + i).value || ""
  ).trim();
  let newText = (
    document.getElementById("editInstText" + i).value || ""
  ).trim();
  if (!newTitle || !newText) {
    showToast("⚠️", "Title and text cannot be empty.");
    return;
  }
  instructions[i] = { title: newTitle, text: newText };
  renderSidePanels();
  renderAdminPanels();
  showToast("✅", "Instruction updated!");
}
function deleteInst(i) {
  instructions.splice(i, 1);
  renderSidePanels();
  renderAdminPanels();
}
function toggleBan(i) {
  promos[i].banned = !promos[i].banned;
  if (promos[i].banned) bannedNames.push(promos[i].name.toLowerCase());
  else
    bannedNames = bannedNames.filter(function (n) {
      return n !== promos[i].name.toLowerCase();
    });
  renderAll();
  buildTicker();
  renderAdminPanels();
  showToast(
    promos[i].banned ? "🚫" : "✅",
    esc(promos[i].name) +
      (promos[i].banned ? " has been BANNED." : ", unbanned."),
  );
}
function deleteListing(i) {
  if (!confirm("Permanently delete this listing?")) return;
  promos.splice(i, 1);
  renderAll();
  buildTicker();
  renderAdminPanels();
  showToast("🗑️", "Listing deleted.");
}
function renderSidePanels() {
  let al = document.getElementById("annList");
  if (al)
    al.innerHTML =
      announcements
        .map(function (a) {
          return (
            '<div class="announcement-item">' +
            a.text +
            '<div class="ann-date">' +
            esc(a.date) +
            "</div></div>"
          );
        })
        .join("") ||
      '<div style="color:let(--muted);font-size:.8rem;padding:.25rem;">No announcements yet.</div>';
  renderInstructionPanel();
}
function renderInstructionPanel() {
  let il = document.getElementById("instList");
  if (!il) return;
  if (instructions.length === 0) {
    il.innerHTML =
      '<div style="color:let(--muted);font-size:.8rem;padding:.25rem;">No instructions yet. Add them in Admin → Instructions.</div>';
    return;
  }
  il.innerHTML = instructions
    .map(function (inst, i) {
      return (
        '<div class="instruction-item" id="instItem' +
        i +
        '">' +
        "<b>" +
        esc(inst.title) +
        "</b>" +
        '<span id="instText' +
        i +
        '">' +
        esc(inst.text) +
        "</span>" +
        "</div>"
      );
    })
    .join("");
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

// ══════════════════════════════════════════════════════
function addDays(d, n) {
  let x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().split("T")[0];
}
let t0 = todayStr();
promos = [
  {
    id: 1,
    name: "Maria's Boutique",
    promo: "Summer Clearance",
    start: t0,
    end: addDays(t0, 10),
    discount: "50% OFF",
    items: "Dresses, Tops, Accessories",
    location: "Makati, Metro Manila, PH",
    link: "",
    desc: "Ground floor, Greenbelt 3, near Starbucks",
    tier: 2,
    ownsProduct: true,
    banned: false,
    nob: "apparels",
    wallet: null,
  },
  {
    id: 2,
    name: "Tech World PH",
    promo: "Gadget Blowout",
    start: t0,
    end: addDays(t0, 5),
    discount: "₱2,000 OFF",
    items: "Laptops, Tablets, Phones",
    location: "SM MoA, Pasay City, PH",
    link: "https://example.com",
    desc: "2nd floor East wing",
    tier: 2,
    ownsProduct: false,
    banned: false,
    nob: "gadgets",
    wallet: null,
  },
  {
    id: 3,
    name: "FreshMart Grocery",
    promo: "Weekend BOGO",
    start: t0,
    end: addDays(t0, 2),
    discount: "Buy 1 Get 1",
    items: "Canned Goods, Beverages",
    location: "Las Piñas City, PH",
    link: "",
    desc: "All branches. This weekend only.",
    tier: 1,
    ownsProduct: true,
    banned: false,
    nob: "food",
    wallet: null,
  },
];

// ══════════════════════════════════════════════════════
let walletAddress = null;
let walletTier = 0;
let nftLinks = { tier1: "", tier2: "" };
let enrolledMembers = { tier1: [], tier2: [] };
let _dAppClient = null;
// Payment settings
let paymentSettings = {
  wallet: "tz29cFey5qSECYZwfvczPfj8NNTpKPgTvKVg", // default payment receiver
  tier1Price: 5, // in Tez
  tier2Price: 10, // in Tez
};
// Session-paid wallets (cleared on page refresh — server-side persistence would be needed for production)
let paidWallets = {}; // {walletAddr: tier}

// ── Load octez.connect SDK on demand ──
async function loadOctezConnect() {
  if (_dAppClient) return _dAppClient;
  try {
    setWCheckMsg("Loading wallet SDK…", "Fetching from CDN…");
    // Try the recommended Trilitech fork first
    let mod = await import("https://esm.sh/@tezos-x/octez.connect-sdk@latest");
    let DC = mod.DAppClient || (mod.default && mod.default.DAppClient);
    if (!DC) throw new Error("DAppClient not found");
    _dAppClient = new DC({
      name: "DealStreets",
      preferredNetwork: mod.NetworkType ? mod.NetworkType.MAINNET : "mainnet",
    });
    // Subscribe to account changes (fires on connect + disconnect)
    if (mod.BeaconEvent) {
      _dAppClient.subscribeToEvent(
        mod.BeaconEvent.ACTIVE_ACCOUNT_SET,
        function (account) {
          if (account && account.address) {
            walletAddress = account.address;
            verifyNFTOwnership();
          }
        },
      );
    }
    return _dAppClient;
  } catch (e1) {
    console.warn(
      "octez.connect-sdk failed, trying airgap beacon-dapp:",
      e1.message,
    );
    try {
      let mod2 = await import("https://esm.sh/@airgap/beacon-dapp@4.3.1");
      let DC2 = mod2.DAppClient || (mod2.default && mod2.default.DAppClient);
      if (!DC2) throw new Error("no DAppClient in beacon-dapp");
      _dAppClient = new DC2({
        name: "DealStreets",
        preferredNetwork: "mainnet",
      });
      return _dAppClient;
    } catch (e2) {
      console.warn("beacon-dapp also failed:", e2.message);
      return null;
    }
  }
}

// ── Open wallet modal ──
function openWalletModal() {
  document.getElementById("walletModal").classList.add("open");
  if (walletAddress) {
    showWStep3();
    renderTierDisplay();
  } else {
    showWStep1();
  }
}
function closeWalletModal() {
  document.getElementById("walletModal").classList.remove("open");
}

function showWStep1() {
  ["wStep1", "wStep2", "wStep3"].forEach(function (id) {
    document.getElementById(id).classList.remove("active");
  });
  document.getElementById("wStep1").classList.add("active");
}
function showWStep2() {
  ["wStep1", "wStep2", "wStep3"].forEach(function (id) {
    document.getElementById(id).classList.remove("active");
  });
  document.getElementById("wStep2").classList.add("active");
}
function showWStep3() {
  ["wStep1", "wStep2", "wStep3"].forEach(function (id) {
    document.getElementById(id).classList.remove("active");
  });
  document.getElementById("wStep3").classList.add("active");
}
function setWCheckMsg(main, sub) {
  let m = document.getElementById("wCheckMsg");
  let s = document.getElementById("wCheckSub");
  if (m) m.textContent = main || "Connecting…";
  if (s) s.textContent = sub || "";
}

// ── Main connect flow ──
async function startWalletConnect() {
  showWStep2();
  setWCheckMsg("Loading wallet SDK…", "Please wait…");
  let client = await loadOctezConnect();
  if (!client) {
    showWStep1();
    showToast(
      "ℹ️",
      "Wallet SDK unavailable — paste your address below instead.",
    );
    document.getElementById("manualAddr").focus();
    return;
  }
  try {
    setWCheckMsg(
      "Opening wallet picker…",
      "Choose your wallet in the popup / QR code",
    );
    // requestPermissions() shows Beacon's built-in wallet selector UI
    // (QR code + list of wallets: Kukai, Temple, Naan, AirGap, Umami…)
    let perms = await client.requestPermissions();
    walletAddress = perms.address;
    setWCheckMsg("Verifying NFT membership…", "Checking objkt.com…");
    await verifyNFTOwnership();
  } catch (e) {
    console.warn("Wallet connect error:", e);
    showWStep1();
    if (
      e &&
      e.title !== "Aborted" &&
      (!e.message || e.message.indexOf("Aborted") === -1)
    ) {
      showToast("⚠️", "Connection failed. Try pasting your address manually.");
    }
  }
}

function cancelWalletConnect() {
  if (_dAppClient) {
    try {
      _dAppClient.clearActiveAccount();
    } catch (e) {}
  }
  showWStep1();
}

// ── Manual address entry ──
function connectManual() {
  let addr = (document.getElementById("manualAddr").value || "").trim();
  if (!addr) {
    showToast("⚠️", "Please enter a wallet address.");
    return;
  }
  if (!/^tz[1-3]/.test(addr) && !/^KT1/.test(addr)) {
    showToast("⚠️", "Address must start with tz1, tz2, tz3, or KT1.");
    return;
  }
  walletAddress = addr;
  showWStep2();
  setWCheckMsg("Verifying NFT ownership…", "Checking objkt.com…");
  verifyNFTOwnership();
}

// ── NFT verification via objkt.com GraphQL ──
async function verifyNFTOwnership() {
  // In payment version: check enrolled members + session-paid wallets
  walletTier = 0;
  if (walletAddress) {
    let addrLower = walletAddress.toLowerCase();
    // Check enrolled admin members first
    for (let i = 0; i < enrolledMembers.tier2.length; i++) {
      if (enrolledMembers.tier2[i].toLowerCase() === addrLower) {
        walletTier = 2;
        break;
      }
    }
    if (walletTier === 0) {
      for (let j = 0; j < enrolledMembers.tier1.length; j++) {
        if (enrolledMembers.tier1[j].toLowerCase() === addrLower) {
          walletTier = 1;
          break;
        }
      }
    }
    // Check session-paid wallets
    if (walletTier === 0 && paidWallets[addrLower]) {
      walletTier = paidWallets[addrLower];
    }
  }
  showWStep3();
  renderTierDisplay();
  updateMembershipOptions();
  closeWalletModal();
  updateNavWalletUI();
  let msg =
    walletTier === 2
      ? "Premium membership active! 🥇"
      : walletTier === 1
        ? "Basic membership active! 🥈"
        : "Wallet connected — no membership yet.";
  showToast(walletTier > 0 ? "✅" : "ℹ️", msg);
}

function savePaymentSettings() {
  let w = (document.getElementById("adminPayWallet").value || "").trim();
  let p1 = parseFloat(document.getElementById("adminTier1Price").value) || 5;
  let p2 = parseFloat(document.getElementById("adminTier2Price").value) || 10;
  if (w && !/^tz[123]/.test(w)) {
    showToast("⚠️", "Wallet must start with tz1, tz2, or tz3.");
    return;
  }
  if (w) paymentSettings.wallet = w;
  paymentSettings.tier1Price = p1;
  paymentSettings.tier2Price = p2;
  document.getElementById("currentPayWallet").textContent =
    paymentSettings.wallet;
  updateMembershipOptions();
  updateMembershipBar();
  showToast("✅", "Payment settings saved!");
}
function updateMembershipOptions() {
  let optDiv = document.getElementById("membershipOptions");
  if (!optDiv) return;
  // Show purchase options only if no tier yet
  optDiv.style.display = walletTier === 0 ? "" : "none";
  // Update price labels
  document.getElementById("tier1PriceLabel").textContent =
    paymentSettings.tier1Price + " ꜩ";
  document.getElementById("t1PayLabel").textContent =
    paymentSettings.tier1Price + " ꜩ";
  document.getElementById("tier2PriceLabel").textContent =
    paymentSettings.tier2Price + " ꜩ";
  document.getElementById("t2PayLabel").textContent =
    paymentSettings.tier2Price + " ꜩ";
  // Show info links if set
  let b1 = document.getElementById("buyT1Btn");
  let b2 = document.getElementById("buyT2Btn");
  if (b1) {
    b1.style.display = nftLinks.tier1 ? "" : "none";
    b1.href = nftLinks.tier1 || "#";
  }
  if (b2) {
    b2.style.display = nftLinks.tier2 ? "" : "none";
    b2.href = nftLinks.tier2 || "#";
  }
}

function showPayBtn(tier) {
  if (tier === 1) {
    document.getElementById("basicBecomeBtn").style.display = "none";
    document.getElementById("basicPayBtn").style.display = "";
    document.getElementById("premiumBecomeBtn").style.display = "";
    document.getElementById("premiumPayBtn").style.display = "none";
  } else {
    document.getElementById("premiumBecomeBtn").style.display = "none";
    document.getElementById("premiumPayBtn").style.display = "";
    document.getElementById("basicBecomeBtn").style.display = "";
    document.getElementById("basicPayBtn").style.display = "none";
  }
}

async function payForMembership(tier) {
  let client = await loadOctezConnect();
  if (!client && !walletAddress) {
    showToast("⚠️", "Wallet not connected.");
    return;
  }
  let amountTez =
    tier === 2 ? paymentSettings.tier2Price : paymentSettings.tier1Price;
  let amountMutez = Math.round(amountTez * 1000000).toString();
  let receiver = paymentSettings.wallet;
  if (!receiver) {
    showToast("❌", "No payment wallet configured. Contact admin.");
    return;
  }
  showWStep2();
  setWCheckMsg("Sending payment…", "Approve the transaction in your wallet");
  try {
    let result;
    if (client) {
      result = await client.requestOperation({
        operationDetails: [
          {
            kind: "transaction",
            destination: receiver,
            amount: amountMutez,
          },
        ],
      });
    } else {
      // Fallback: if no SDK, simulate for manual verification
      result = { transactionHash: "manual" };
    }
    // Grant tier immediately after broadcast
    walletTier = tier;
    let addrLower = (walletAddress || "").toLowerCase();
    paidWallets[addrLower] = tier;
    showWStep3();
    renderTierDisplay();
    updateMembershipOptions();
    updateNavWalletUI();
    closeMembershipModal();
    closeWalletModal();
    let opHash = result.transactionHash || result.opHash || "";
    showToast(
      "✅",
      (tier === 2 ? "Premium" : "Basic") +
        " membership granted! " +
        (opHash ? "Op: " + opHash.slice(0, 8) + "…" : ""),
    );
  } catch (e) {
    showWStep3();
    renderTierDisplay();
    updateMembershipOptions();
    if (
      e &&
      e.title !== "Aborted" &&
      (!e.message || e.message.indexOf("Aborted") === -1)
    ) {
      showToast("❌", "Payment failed or rejected. Please try again.");
    } else {
      showToast("ℹ️", "Payment cancelled.");
    }
  }
}

function recheckTier() {
  document.getElementById("walletModal").classList.add("open");
  showWStep2();
  setWCheckMsg("Checking membership…", "Verifying…");
  verifyNFTOwnership();
}

async function recheckNFT() {
  recheckTier();
}

async function disconnectWallet() {
  if (_dAppClient) {
    try {
      await _dAppClient.clearActiveAccount();
    } catch (e) {}
    try {
      await _dAppClient.destroy();
    } catch (e) {}
    _dAppClient = null;
  }
  walletAddress = null;
  walletTier = 0;
  updateNavWalletUI();
  closeWalletModal();
  showToast("🔌", "Wallet disconnected.");
}

function renderTierDisplay() {
  let addrEl = document.getElementById("wAddrDisplay");
  if (addrEl && walletAddress) addrEl.textContent = walletAddress;
  let icon = document.getElementById("wTierIcon");
  let label = document.getElementById("wTierLabel");
  let desc = document.getElementById("wTierDesc");
  if (!icon) return;
  if (walletTier === 2) {
    icon.textContent = "🥇";
    label.textContent = "Premium Member";
    label.style.color = "#ffd060";
    desc.textContent =
      "Premium membership active. You can list promos on the ticker and submit banner images.";
  } else if (walletTier === 1) {
    icon.textContent = "🥈";
    label.textContent = "Basic Member";
    label.style.color = "#8ab4ff";
    desc.textContent =
      "Basic membership active. You can list promos in the main table.";
  } else {
    icon.textContent = "🚫";
    label.textContent = "No Active Membership";
    label.style.color = "#ff8888";
    desc.textContent =
      "Purchase a Basic (" +
      paymentSettings.tier1Price +
      " ꜩ) or Premium (" +
      paymentSettings.tier2Price +
      " ꜩ) membership below to start listing.";
  }
}

function updateNavWalletUI() {
  let btn = document.getElementById("walletBtn");
  updateMembershipBar();
  let listNav = document.getElementById("listPromoNavBtn");
  let listEmpty = document.getElementById("listPromoEmptyBtn");

  // Enable List Promo only when wallet connected AND has a valid tier
  let canList = walletAddress && walletTier > 0;
  if (listNav) {
    listNav.disabled = !canList;
    listNav.style.opacity = canList ? "" : ".4";
    listNav.style.cursor = canList ? "" : "not-allowed";
    listNav.title = canList
      ? ""
      : !walletAddress
        ? "Connect wallet to list promos"
        : "Your wallet has no matching membership NFT";
  }
  if (listEmpty) {
    listEmpty.disabled = !canList;
    listEmpty.style.opacity = canList ? "" : ".4";
    listEmpty.style.cursor = canList ? "" : "not-allowed";
  }

  // Enable banner submit only for Tier 2
  let canBanner = walletTier === 2;
  ["submitBannerNavBtn", "submitBannerOverlayBtn"].forEach(function (id) {
    let el = document.getElementById(id);
    if (!el) return;
    el.disabled = !canBanner;
    el.style.opacity = canBanner ? "" : ".4";
    el.style.cursor = canBanner ? "" : "not-allowed";
    el.title = canBanner
      ? ""
      : "Tier 2 membership required to submit banner images";
  });
  btn.textContent =
    "✅ " + walletAddress.slice(0, 6) + "…" + walletAddress.slice(-4);
  btn.classList.add("wc");
  wrap.style.display = "";
  wrap.innerHTML =
    walletTier === 2
      ? '<span class="nft-pill np-t2">🥇 Tier 2</span>'
      : walletTier === 1
        ? '<span class="nft-pill np-t1">🥈 Tier 1</span>'
        : '<span class="nft-pill np-none">🚫 No NFT</span>';
}

function saveNFTLinks() {
  let t1 = (document.getElementById("adminT1Link").value || "").trim();
  let t2 = (document.getElementById("adminT2Link").value || "").trim();
  if (t1) nftLinks.tier1 = t1;
  if (t2) nftLinks.tier2 = t2;
  updateBuyButtons();
  showToast("✅", "Collection links saved!");
}
function updateBuyButtons() {
  // Step 1 buy buttons
  let b1 = document.getElementById("buyT1Btn");
  let b2 = document.getElementById("buyT2Btn");
  if (b1) b1.href = nftLinks.tier1 || "https://objkt.com";
  if (b2) b2.href = nftLinks.tier2 || "https://objkt.com";
  // Step 3 buy buttons
  let b1s3 = document.getElementById("buyT1BtnS3");
  let b2s3 = document.getElementById("buyT2BtnS3");
  if (b1s3) b1s3.href = nftLinks.tier1 || "https://objkt.com";
  if (b2s3) b2s3.href = nftLinks.tier2 || "https://objkt.com";
}
function populateNFTLinkFields() {
  let l1 = document.getElementById("adminT1Link");
  let l2 = document.getElementById("adminT2Link");
  if (l1 && nftLinks.tier1 !== "https://objkt.com") l1.value = nftLinks.tier1;
  if (l2 && nftLinks.tier2 !== "https://objkt.com") l2.value = nftLinks.tier2;
}

function renderAdminImages() {
  let listEl = document.getElementById("adminImagesList");
  let emptyEl = document.getElementById("adminImagesEmpty");
  if (!listEl) return;
  if (bannerImages.length === 0) {
    listEl.innerHTML = "";
    if (emptyEl) emptyEl.style.display = "";
    return;
  }
  if (emptyEl) emptyEl.style.display = "none";
  listEl.innerHTML = bannerImages
    .map(function (img, i) {
      let linked = img.linkedPromo
        ? "🔗 Linked to: " + esc(img.linkedPromo)
        : "(not linked to a promo)";
      return (
        '<div class="img-admin-row">' +
        '<img class="img-admin-thumb" src="' +
        img.src +
        '" alt="' +
        esc(img.name || "banner") +
        '"/>' +
        '<div class="img-admin-info">' +
        '<div class="img-admin-name">' +
        esc(img.name || "Untitled image") +
        "</div>" +
        '<div class="img-admin-linked">' +
        linked +
        "</div>" +
        "</div>" +
        '<button class="ann-del" onclick="deleteBannerImage(' +
        i +
        ')" title="Delete this banner image">🗑️</button>' +
        "</div>"
      );
    })
    .join("");
}
function deleteBannerImage(i) {
  if (!confirm("Delete this banner image? This cannot be undone.")) return;
  bannerImages.splice(i, 1);
  buildBanner();
  renderAdminImages();
  showToast("🗑️", "Banner image deleted.");
}
function saveNFTContracts() {} // not used in payment version
function updateContractStatus() {} // not used in payment version
function populateNFTPane() {
  let pw = document.getElementById("adminPayWallet");
  let p1 = document.getElementById("adminTier1Price");
  let p2 = document.getElementById("adminTier2Price");
  if (pw) pw.value = paymentSettings.wallet;
  if (p1) p1.value = paymentSettings.tier1Price;
  if (p2) p2.value = paymentSettings.tier2Price;
  let cpw = document.getElementById("currentPayWallet");
  if (cpw) cpw.textContent = paymentSettings.wallet;
  populateNFTLinkFields();
}

// ══════════════════════════════════════════════════════
function addEnrolled(tier) {
  let inputId = tier === 2 ? "enrollT2Input" : "enrollT1Input";
  let addr = (document.getElementById(inputId).value || "").trim();
  if (!addr) {
    showToast("⚠️", "Enter a wallet address.");
    return;
  }
  if (!/^tz[1-3]/.test(addr) && !/^KT1/.test(addr)) {
    showToast("⚠️", "Address must start with tz1, tz2, tz3, or KT1.");
    return;
  }
  let list = tier === 2 ? enrolledMembers.tier2 : enrolledMembers.tier1;
  let otherList = tier === 2 ? enrolledMembers.tier1 : enrolledMembers.tier2;
  // Check not already enrolled in either tier
  if (
    list.some(function (a) {
      return a.toLowerCase() === addr.toLowerCase();
    })
  ) {
    showToast("⚠️", "Address already enrolled in Tier " + tier + ".");
    return;
  }
  if (
    otherList.some(function (a) {
      return a.toLowerCase() === addr.toLowerCase();
    })
  ) {
    showToast(
      "⚠️",
      "Address already enrolled in the other tier. Remove it there first.",
    );
    return;
  }
  list.push(addr);
  document.getElementById(inputId).value = "";
  renderEnrolledLists();
  // Re-verify connected wallet immediately in case this address just got enrolled
  if (walletAddress && walletAddress.toLowerCase() === addr.toLowerCase()) {
    verifyNFTOwnership();
  }
  showToast("✅", "Wallet enrolled as Tier " + tier + ".");
}

function removeEnrolled(tier, index) {
  let list = tier === 2 ? enrolledMembers.tier2 : enrolledMembers.tier1;
  let removed = list.splice(index, 1)[0];
  renderEnrolledLists();
  // If the currently connected wallet was just removed, re-verify
  if (
    walletAddress &&
    removed &&
    walletAddress.toLowerCase() === removed.toLowerCase()
  ) {
    verifyNFTOwnership();
  }
  showToast("🗑️", "Wallet removed from Tier " + tier + " enrolled list.");
}

function renderEnrolledLists() {
  let t2el = document.getElementById("enrollT2List");
  let t1el = document.getElementById("enrollT1List");
  if (t2el) {
    t2el.innerHTML =
      enrolledMembers.tier2.length === 0
        ? '<div class="enroll-empty">No Tier 2 wallets enrolled.</div>'
        : enrolledMembers.tier2
            .map(function (addr, i) {
              return (
                '<div class="enroll-row enroll-tier2">' +
                '<span class="enroll-addr">🥇 ' +
                esc(addr) +
                "</span>" +
                '<button class="ann-del" onclick="removeEnrolled(2,' +
                i +
                ')" title="Remove">✕</button>' +
                "</div>"
              );
            })
            .join("");
  }
  if (t1el) {
    t1el.innerHTML =
      enrolledMembers.tier1.length === 0
        ? '<div class="enroll-empty">No Tier 1 wallets enrolled.</div>'
        : enrolledMembers.tier1
            .map(function (addr, i) {
              return (
                '<div class="enroll-row enroll-tier1">' +
                '<span class="enroll-addr">🥈 ' +
                esc(addr) +
                "</span>" +
                '<button class="ann-del" onclick="removeEnrolled(1,' +
                i +
                ')" title="Remove">✕</button>' +
                "</div>"
              );
            })
            .join("");
  }
}

// ══════════════════════════════════════════════════════
function openMembershipModal(preferTier) {
  // Update price labels from current settings
  document.getElementById("memT1PriceLabel").textContent =
    paymentSettings.tier1Price + " ꜩ";
  document.getElementById("memPayT1Label").textContent =
    paymentSettings.tier1Price + " ꜩ";
  document.getElementById("memT2PriceLabel").textContent =
    paymentSettings.tier2Price + " ꜩ";
  document.getElementById("memPayT2Label").textContent =
    paymentSettings.tier2Price + " ꜩ";

  let noWallet = !walletAddress;
  document.getElementById("memWalletWarn").style.display = noWallet
    ? "flex"
    : "none";

  // Dim whichever tier the user already has
  let t1card = document.getElementById("memTier1Card");
  let t2card = document.getElementById("memTier2Card");
  let t1btn = document.getElementById("memPayT1Btn");
  let t2btn = document.getElementById("memPayT2Btn");

  // If already Tier 2, hide both pay buttons (already at max)
  if (walletTier === 2) {
    t1btn.disabled = true;
    t1btn.textContent = "✅ Already a Member";
    t2btn.disabled = true;
    t2btn.textContent = "✅ Premium Active";
    t1card.style.opacity = ".5";
  } else if (walletTier === 1) {
    // Basic — can upgrade to premium only
    t1btn.disabled = true;
    t1btn.textContent = "✅ Basic Active";
    t1card.style.opacity = ".6";
    t2btn.disabled = noWallet;
    t2btn.innerHTML =
      '💳 Pay <span id="memPayT2Label">' +
      paymentSettings.tier2Price +
      " ꜩ</span> — Upgrade to Premium";
  } else {
    // No tier
    t1btn.disabled = noWallet;
    t1btn.innerHTML =
      "💳 Pay <span>" +
      paymentSettings.tier1Price +
      "</span> ꜩ — Become Basic Member";
    t2btn.disabled = noWallet;
    t2btn.innerHTML =
      "💳 Pay <span>" +
      paymentSettings.tier2Price +
      "</span> ꜩ — Become Premium Member";
    t1card.style.opacity = "";
    t2card.style.opacity = "";
  }

  // Highlight preferred tier
  t1card.style.borderWidth = preferTier === 1 ? "2.5px" : "1.5px";
  t2card.style.borderWidth = preferTier === 2 ? "2.5px" : "1.5px";

  document.getElementById("membershipModal").classList.add("open");
}
function closeMembershipModal() {
  document.getElementById("membershipModal").classList.remove("open");
}

function updateMembershipBar() {
  let notConn = document.getElementById("mbNotConnected");
  let conn = document.getElementById("mbConnected");
  let pill = document.getElementById("mbActivePill");
  let upBtn = conn ? conn.querySelector("button") : null;

  // Update price labels in bar
  let p1 = document.getElementById("mbT1Price");
  let p2 = document.getElementById("mbT2Price");
  if (p1) p1.textContent = paymentSettings.tier1Price + " ꜩ / listing access";
  if (p2) p2.textContent = paymentSettings.tier2Price + " ꜩ / ticker + banners";

  if (walletTier > 0) {
    if (notConn) notConn.style.display = "none";
    if (conn) {
      conn.style.display = "flex";
      if (pill) {
        if (walletTier === 2) {
          pill.textContent = "🥇 Premium Member Active";
          pill.className = "mc-active t2";
          if (upBtn) upBtn.style.display = "none"; // already max tier
        } else {
          pill.textContent = "🥈 Basic Member Active";
          pill.className = "mc-active t1";
          if (upBtn) upBtn.style.display = "";
        }
      }
    }
  } else {
    if (notConn) notConn.style.display = "flex";
    if (conn) conn.style.display = "none";
  }
}

// ══════════════════════════════════════════════════════
renderSidePanels();
buildBanner();
buildTicker();
renderAll();
updateNavWalletUI();
updateBuyButtons();
updateMembershipBar();
setInterval(function () {
  renderAll();
  buildTicker();
  buildBanner();
}, 60000);
