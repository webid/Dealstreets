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
