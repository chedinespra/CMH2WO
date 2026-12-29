let csrf = "";
const $ = id => document.getElementById(id);

async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    ...options
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

function money(amount) {
  return "\u20B1" + Number(amount).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// GET CSRF TOKEN
async function getCsrf() {
  const data = await api("/api/csrf");
  csrf = data.token;
  return csrf;
}

// SHOW LOGIN OR DASHBOARD
function showLogin() {
  $("proofModal").classList.add("hidden");
  $("proofImage").removeAttribute("src");
  $("loginPanel").hidden = false;
  $("adminContent").hidden = true;
  $("fatalAssetsPanel").hidden = true;
  $("tutorialManager").hidden = true;
  $("passwordPanel").hidden = true;
  $("logout").hidden = true;
}

function showDashboard() {
  $("loginPanel").hidden = true;
  $("adminContent").hidden = false;
  $("fatalAssetsPanel").hidden = false;
  $("tutorialManager").hidden = false;
  $("logout").hidden = false;
}

// ADMIN LOGIN
$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const button = $("loginButton");
  const error = $("loginError");

  button.disabled = true;
  button.textContent = "PLEASE WAIT...";
  error.textContent = "";

  try {
    await getCsrf();

    const result = await api("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrf
      },
      body: JSON.stringify({
        username: $("loginUsername").value.trim(),
        password: $("loginPassword").value
      })
    });

    csrf = result.token;
    $("loginPassword").value = "";

    showDashboard();
    await loadDashboard();

    toast("Admin login successful.");

  } catch (err) {
    showLogin();
    error.textContent = err.message.toLowerCase().includes("invalid username or password")
      ? "INVALID USERNAME OR PASSWORD"
      : err.message;
  } finally {
    button.disabled = false;
    button.textContent = "LOGIN TO DASHBOARD \u2192";
  }
});

// LOAD DASHBOARD DATA
async function loadDashboard() {
  const [stats, orders, pub] = await Promise.all([
    api("/api/admin/stats"),
    api("/api/admin/orders"),
    api("/api/public")
  ]);

  $("total").textContent = stats.total;
  $("pending").textContent = stats.pending;
  $("approved").textContent = stats.approved;
  $("rejected").textContent = stats.rejected;
  $("revenue").textContent = money(stats.revenue);

  $("siteName").value = pub.siteName;
  $("price1").value = pub.fatalPrices?.[1] || 129;
  $("price7").value = pub.fatalPrices?.[7] || 259;
  if ($("price15")) $("price15").value = pub.fatalPrices?.[15] || 389;
  $("price30").value = pub.fatalPrices?.[30] || 519;
  $("contactUrl").value = pub.contactUrl || "";
  if ($("tutorialTikTokUrl")) $("tutorialTikTokUrl").value = pub.tutorialTikTokUrl || "";
  $("gcashName").value = pub.gcashName || "";
  $("gcashNumber").value = pub.gcashNumber || "";
  if ($("usdtWallet")) $("usdtWallet").value = pub.usdtWallet || "";
  if ($("usdtRate")) $("usdtRate").value = pub.usdtRate || 58;
  for (let i = 1; i <= 3; i++) {
    const titleInput = $("apk" + i + "Title");
    const status = $("apk" + i + "Status");

    if (titleInput) {
      titleInput.value = pub["apk" + i + "Title"] ||
        (i === 1 ? pub.apkTitle || "FATAL MENU APK" : "");
    }

    if (status) {
      const uploaded = pub["apk" + i + "Url"] ||
        (i === 1 ? pub.apkUrl : "");

      status.textContent = uploaded
        ? "APK " + i + " uploaded."
        : "No APK " + i + " uploaded yet.";
    }
  }
for (let i = 1; i <= 3; i++) {
    if ($("resource" + i + "Title")) {
      $("resource" + i + "Title").value = pub["resource" + i + "Title"] || "";
    }
    if ($("resource" + i + "Url")) {
      $("resource" + i + "Url").value = pub["resource" + i + "Url"] || "";
    }
  }

  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentOrders = orders.filter(order => {
    const rawDate = String(order.createdAt || "");
    const normalizedDate = rawDate.includes("T") ? rawDate : rawDate.replace(" ", "T");
    const createdAt = new Date(normalizedDate.endsWith("Z") ? normalizedDate : normalizedDate + "Z");
    return !Number.isNaN(createdAt.getTime()) && createdAt.getTime() >= cutoff;
  });

  $("ordersBody").innerHTML = recentOrders.length
    ? recentOrders.map(order => `
      <tr>
        <td>
          <strong>${esc(order.transactionId || String(order.id).slice(0, 8))}</strong>
          <br>
          <small>${esc(new Date(String(order.createdAt || "").replace(" ", "T") + "Z").toLocaleString())}</small>
        </td>
        <td>${esc(order.username)}</td>
        <td><strong>${esc(order.menuType || "FATAL")} MENU</strong><br><small>${esc(order.devices)} device(s) &#183; ${esc(order.days)} day(s)</small></td>
        <td>${money(order.amount)}</td>
        <td><strong>${esc(order.paymentMethod || "GCash")}</strong></td>
        <td>${esc(order.referenceNumber || "\u2014")}</td>
        <td>
          <button class="action" data-view="${esc(order.id)}" data-proof="${esc(order.proofUrl || "")}">VIEW</button>
        </td>
        <td>
          <span class="status ${esc(order.status)}">${esc(order.status)}</span>
        </td>
        <td>
          <div class="actions">
            <button class="action approve"
              data-status="APPROVED"
              data-id="${esc(order.id)}"
              ${order.status === "APPROVED" ? "disabled" : ""}>
              APPROVE
            </button>

            <button class="action reject"
              data-status="REJECTED"
              data-id="${esc(order.id)}"
              ${order.status === "REJECTED" ? "disabled" : ""}>
              REJECT
            </button>

            <div class="access-key-editor">
              <input
                class="access-key-input"
                type="text"
                maxlength="500"
                placeholder="ENTER RIO RISE ACCESS KEY"
                value="${esc(order.accessKey || "")}"
                aria-label="Customer access key">
              <button class="action" type="button" data-save-access-key="${esc(order.id)}">
                SAVE ACCESS KEY
              </button>
              ${order.accessKeySentAt ? `<small class="access-key-time">Saved: ${esc(order.accessKeySentAt)}</small>` : ""}
            </div>

            <button class="action" data-delete="${esc(order.id)}">
              DELETE
            </button>
          </div>
        </td>
      </tr>
    `).join("")
    : '<tr><td colspan="9" class="empty">No recent customer orders within the last 7 days.</td></tr>';
}

// REFRESH
$("refresh").addEventListener("click", async () => {
  try {
    await loadDashboard();
    toast("Dashboard refreshed.");
  } catch (err) {
    toast(err.message);
  }
});


// ORDER ACTIONS
$("ordersBody").addEventListener("click", async event => {
  const view = event.target.closest("[data-view]");
  const status = event.target.closest("[data-status]");
  const del = event.target.closest("[data-delete]");
  const saveKey = event.target.closest("[data-save-access-key]");

  try {
    if (saveKey) {
      const editor = saveKey.closest(".access-key-editor");
      const input = editor?.querySelector(".access-key-input");
      const accessKey = input?.value.trim() || "";

      if (!accessKey) {
        toast("Enter an access key first.");
        return;
      }

      await api(`/api/admin/orders/${saveKey.dataset.saveAccessKey}/access-key`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrf
        },
        body: JSON.stringify({ accessKey })
      });

      toast("Access key saved successfully.");
      await loadDashboard();
      return;
    }

    if (view) {
      const orderId = view.dataset.view;
      const proofUrl = view.dataset.proof;

      if (!proofUrl) {
        toast("Payment proof URL missing.");
        return;
      }

      const proofImage = $("proofImage");
      const proofModal = $("proofModal");

      proofImage.onload = () => toast("Payment proof loaded.");
      proofImage.onerror = () => toast("Unable to load payment proof.");

      proofImage.removeAttribute("src");
      proofModal.classList.remove("hidden");
      proofImage.src = proofUrl;
      return;
    }

    if (del) {
      if (!confirm("Are you sure you want to permanently delete this order?")) return;

      await api(`/api/admin/orders/${del.dataset.delete}`, {
        method: "DELETE",
        headers: {
          "X-CSRF-Token": csrf
        }
      });

      toast("Order deleted successfully.");
      await loadDashboard();
      return;
    }

    if (status) {
      const newStatus = status.dataset.status;

      if (!confirm(`Mark this payment ${newStatus.toLowerCase()}?`)) return;

      await api(`/api/admin/orders/${status.dataset.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrf
        },
        body: JSON.stringify({ status: newStatus })
      });

      toast("Payment status updated.");
      await loadDashboard();
    }
  } catch (err) {
    toast(err.message);
  }
});

// CLOSE PAYMENT PROOF
$("closeModal").addEventListener("click", () => {
  $("proofModal").classList.add("hidden");
});

$("proofModal").addEventListener("click", event => {
  if (event.target === $("proofModal")) {
    $("proofModal").classList.add("hidden");
  }
});

// SAVE WEBSITE SETTINGS
$("settingsForm").addEventListener("submit", async event => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  try {
    await api("/api/admin/settings", {
      method: "POST",
      headers: {
        "X-CSRF-Token": csrf
      },
      body: formData
    });

    toast("Website settings saved.");
    await loadDashboard();
  } catch (err) {
    toast(err.message);
  }
});

// SAVE TIKTOK TUTORIAL URL AND UPLOAD THREE APK FILES
const fatalAssetsForm = $("fatalAssetsForm");

if (fatalAssetsForm) {
  fatalAssetsForm.addEventListener("submit", async event => {
    event.preventDefault();

    const tutorialTikTokUrl = $("tutorialTikTokUrl")?.value.trim() || "";
    const apkFiles = [1, 2, 3].map(i =>
      $("apk" + i + "File")?.files?.[0] || null
    );

    const titles = [1, 2, 3].map(i =>
      $("apk" + i + "Title")?.value.trim() || ""
    );

    for (let i = 0; i < 3; i++) {
      if (apkFiles[i] && apkFiles[i].size > 30 * 1024 * 1024) {
        toast("APK " + (i + 1) + " must be 30 MB or smaller.");
        return;
      }

      if (apkFiles[i] && !/\.apk$/i.test(apkFiles[i].name)) {
        toast("APK " + (i + 1) + " must be an APK file.");
        return;
      }
    }

    const formData = new FormData();

    formData.append("tutorialTikTokUrl", tutorialTikTokUrl);

    for (let i = 1; i <= 3; i++) {
      formData.append("apk" + i + "Title", titles[i - 1]);

      if (apkFiles[i - 1]) {
        formData.append("apkFile" + i, apkFiles[i - 1]);
      }
    }

    const submitButton =
      fatalAssetsForm.querySelector('button[type="submit"]');

    try {
      if (submitButton) submitButton.disabled = true;

      const result = await api("/api/admin/fatal-assets", {
        method: "POST",
        headers: {
          "X-CSRF-Token": csrf
        },
        body: formData
      });

      toast(result.message || "Files uploaded successfully.");

      fatalAssetsForm.reset();
      await loadDashboard();
    } catch (err) {
      toast(err.message);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
// BINANCE TUTORIAL IMAGE PREVIEWS
for (let step = 1; step <= 9; step++) {
  const input = $(`tutorialImage${step}`);
  const preview = $(`tutorialPreview${step}`);

  if (input && preview) {
    input.addEventListener("change", () => {
      const file = input.files[0];

      if (!file) {
        preview.hidden = true;
        preview.removeAttribute("src");
        return;
      }

      if (!["image/jpeg", "image/png"].includes(file.type)) {
        input.value = "";
        preview.hidden = true;
        toast("Only JPG and PNG images are allowed.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        input.value = "";
        preview.hidden = true;
        toast("Maximum image size is 5 MB.");
        return;
      }

      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    });
  }
}

// SAVE BINANCE TUTORIAL IMAGES
const saveTutorialImages = $("saveTutorialImages");

if (saveTutorialImages) {
  saveTutorialImages.addEventListener("click", async () => {
    const formData = new FormData();
    let selected = 0;

    for (let step = 1; step <= 9; step++) {
      const input = $(`tutorialImage${step}`);
      const file = input?.files?.[0];

      if (file) {
        formData.append(`step${step}`, file);
        selected++;
      }
    }

    if (!selected) {
      toast("Select at least one tutorial screenshot.");
      return;
    }

    saveTutorialImages.disabled = true;
    saveTutorialImages.textContent = "UPLOADING...";

    try {
      const result = await api("/api/admin/tutorial-images", {
        method: "POST",
        headers: {
          "X-CSRF-Token": csrf
        },
        body: formData
      });

      toast(result.message || "Tutorial screenshots saved.");

      for (let step = 1; step <= 9; step++) {
        const input = $(`tutorialImage${step}`);
        if (input?.files?.length) input.value = "";
      }
    } catch (err) {
      toast(err.message);
    } finally {
      saveTutorialImages.disabled = false;
      saveTutorialImages.textContent = "SAVE TUTORIAL SCREENSHOTS";
    }
  });
}
// CHANGE PASSWORD
$("passwordForm").addEventListener("submit", async event => {
  event.preventDefault();

  try {
    await api("/api/admin/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrf
      },
      body: JSON.stringify({
        currentPassword: $("currentPassword").value,
        newPassword: $("newPassword").value
      })
    });

    toast("Password changed. Please log in again.");

    setTimeout(async () => {
      try {
        await api("/api/admin/logout", {
          method: "POST",
          headers: { "X-CSRF-Token": csrf }
        });
      } catch (_) {}

      location.reload();
    }, 1200);

  } catch (err) {
    toast(err.message);
  }
});

// LOGOUT
$("logout").addEventListener("click", async () => {
  try {
    await api("/api/admin/logout", {
      method: "POST",
      headers: {
        "X-CSRF-Token": csrf
      }
    });

    csrf = "";
    showLogin();
    await getCsrf();
    toast("Logged out successfully.");

  } catch (err) {
    toast(err.message);
  }
});

// ADMIN PANEL TOGGLES
$("toggleSettings").addEventListener("click", () => {
  $("settingsPanel").hidden = false;
  $("passwordPanel").hidden = true;
});

$("togglePassword").addEventListener("click", () => {
  $("passwordPanel").hidden = false;
  $("settingsPanel").hidden = true;
});

document.querySelectorAll(".close-settings").forEach(button => {
  button.addEventListener("click", () => {
    $("settingsPanel").hidden = true;
    $("passwordPanel").hidden = true;
  });
});

// INITIAL CHECK
async function initialize() {
  showLogin();

  try {
    const me = await api("/api/admin/me");
    csrf = me.token;

    showDashboard();
    await loadDashboard();

  } catch (err) {
    if (err.message === "Admin login required.") {
      try {
        await getCsrf();
      } catch (csrfError) {
        $("loginError").textContent = csrfError.message;
      }

      showLogin();
    } else {
      $("loginError").textContent = err.message;
    }
  }
}

initialize();
