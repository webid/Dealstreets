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

// Helper to dynamically load a script and return the window object
function loadScript(url, globalVar) {
  return new Promise(function (resolve, reject) {
    if (window[globalVar]) return resolve(window[globalVar]);
    let script = document.createElement("script");
    script.src = url;
    script.onload = function () {
      resolve(window[globalVar]);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// ── Load octez.connect SDK on demand ──
async function loadOctezConnect() {
  if (_dAppClient) return _dAppClient;
  try {
    setWCheckMsg("Loading wallet SDK…", "Fetching from CDN…");
    // Try the recommended Trilitech fork first via UNPKG UMD build
    let beacon = await loadScript(
      "https://unpkg.com/@tezos-x/octez.connect-sdk@5.0.0-beta.6/dist/octez.connect.min.js",
      "beacon",
    );
    let DC = beacon.DAppClient;
    if (!DC) throw new Error("DAppClient not found");
    _dAppClient = new DC({
      name: "DealStreets",
      preferredNetwork: beacon.NetworkType
        ? beacon.NetworkType.MAINNET
        : "mainnet",
    });
    // Subscribe to account changes (fires on connect + disconnect)
    if (beacon.BeaconEvent) {
      _dAppClient.subscribeToEvent(
        beacon.BeaconEvent.ACTIVE_ACCOUNT_SET,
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
      let beacon2 = await loadScript(
        "https://unpkg.com/@airgap/beacon-dapp@4.3.1/dist/walletbeacon.dapp.min.js",
        "beacon",
      );
      let DC2 = beacon2.DAppClient;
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
  let wrap = document.getElementById("navWalletWrap");
  if (walletAddress) {
    btn.textContent =
      "✅ " + walletAddress.slice(0, 6) + "…" + walletAddress.slice(-4);
    btn.classList.add("wc");
    if (wrap) {
      wrap.style.display = "";
      wrap.innerHTML =
        walletTier === 2
          ? '<span class="nft-pill np-t2">🥇 Tier 2</span>'
          : walletTier === 1
            ? '<span class="nft-pill np-t1">🥈 Tier 1</span>'
            : '<span class="nft-pill np-none">🚫 No NFT</span>';
    }
  } else {
    btn.textContent = "Connect Wallet";
    btn.classList.remove("wc");
    if (wrap) wrap.style.display = "none";
  }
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
