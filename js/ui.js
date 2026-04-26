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
