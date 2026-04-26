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
