const form = document.getElementById("orderForm");
const devices = document.getElementById("devices");
const days = document.getElementById("days");
const priceDisplay = document.getElementById("price");

const welcomePage = document.getElementById("welcomePage");
const languagePage = document.getElementById("languagePage");
const homePage = document.getElementById("homePage");
const tutorialsPage = document.getElementById("tutorialsPage");
const packagePage = document.getElementById("packagePage");
const paymentPage = document.getElementById("paymentPage");
const confirmationPage = document.getElementById("confirmationPage");
const accountPage = document.getElementById("accountPage");
const accessKeysPage = document.getElementById("accessKeysPage");
const customerAuthPanel = document.getElementById("customerAuthPanel");
const customerDashboard = document.getElementById("customerDashboard");
const customerLoginForm = document.getElementById("customerLoginForm");
const customerRegisterForm = document.getElementById("customerRegisterForm");
const customerAuthMessage = document.getElementById("customerAuthMessage");
const customerDashboardMessage = document.getElementById("customerDashboardMessage");
const customerLoginHistory = document.getElementById("customerLoginHistory");
const customerTransactions = document.getElementById("customerTransactions");
const customerAccessKeys = document.getElementById("customerAccessKeys");

let customerCsrfToken = "";
let customerAuthenticated = false;

const qrContainer = document.getElementById("qrContainer");
const paymentSummary = document.getElementById("paymentSummary");
const referenceInput = document.getElementById("referenceNumber");
const proofInput = document.getElementById("proof");
const result = document.getElementById("result");

const trackId = document.getElementById("trackId");
const trackResult = document.getElementById("trackResult");
const trackingPanel = document.getElementById("trackBtn").closest(".panel");

const startOrder = document.getElementById("startOrder");
const deviceField = document.getElementById("deviceField");

const paymentMethod = document.getElementById("paymentMethod");
const gcashPayment = document.getElementById("gcashPayment");
const usdtPayment = document.getElementById("usdtPayment");

let csrfToken = "";
let currentOrderId = "";
let menuType = "FATAL";
let fatalPrices = { 1: 129, 7: 259, 15: 389, 30: 519 };
let usdtWalletAddress = "";

const translations = {
  en: {
    welcome: "WELCOME TO FATAL MENU",
    continue: "CONTINUE",
    title: "FATAL MENU",
    description: "Choose your subscription plan.",
    username: "Enter your username",
    duration: "Select duration",
    payment: "PAYMENT METHOD",
    submit: "SUBMIT PAYMENT"
  },
  pt: {
    welcome: "BEM-VINDO AO FATAL MENU",
    continue: "CONTINUAR",
    title: "FATAL MENU",
    description: "Escolha seu plano de assinatura.",
    username: "Digite seu nome de usu\u00E1rio",
    duration: "Selecione a dura\u00E7\u00E3o",
    payment: "M\u00C9TODO DE PAGAMENTO",
    submit: "ENVIAR PAGAMENTO"
  },
  id: {
    welcome: "SELAMAT DATANG DI FATAL MENU",
    continue: "LANJUTKAN",
    title: "FATAL MENU",
    description: "Pilih paket langganan Anda.",
    username: "Masukkan nama pengguna",
    duration: "Pilih durasi",
    payment: "METODE PEMBAYARAN",
    submit: "KIRIM PEMBAYARAN"
  }
};

let currentLanguage = "en";

function showPage(page) {
  [welcomePage, languagePage, homePage, tutorialsPage, packagePage, paymentPage, confirmationPage, accountPage, accessKeysPage]
    .forEach(item => {
      if (item) item.hidden = item !== page;
    });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

const openBinanceTutorial = document.getElementById("openBinanceTutorial");
const closeBinanceTutorial = document.getElementById("closeBinanceTutorial");
const binanceTutorial = document.getElementById("binanceTutorial");

if (openBinanceTutorial && closeBinanceTutorial && binanceTutorial) {
  openBinanceTutorial.addEventListener("click", () => {
    paymentPage.hidden = true;
    binanceTutorial.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  closeBinanceTutorial.addEventListener("click", () => {
    binanceTutorial.hidden = true;
    paymentPage.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// LOAD BINANCE TUTORIAL SCREENSHOTS
for (let step = 1; step <= 9; step++) {
  const image = document.getElementById(`tutorialCustomerImage${step}`);
  const placeholder = document.getElementById(`tutorialPlaceholder${step}`);

  if (image && placeholder) {
    image.onload = () => {
      image.hidden = false;
      placeholder.hidden = true;
    };

    image.onerror = () => {
      image.hidden = true;
      placeholder.hidden = false;
    };

    image.src = `/api/tutorial-image/${step}`;
  }
}
function peso(amount) {
  return "\u20B1" + Number(amount || 0).toLocaleString("en-PH");
}

function applyLanguage(language) {
  currentLanguage = translations[language] ? language : "en";
  const t = translations[currentLanguage];

  const welcomeTitle = document.getElementById("welcomeTitle");
  const welcomeContinue = document.getElementById("welcomeContinue");
  const menuTitle = document.getElementById("menuTitle");
  const menuDescription = document.getElementById("menuDescription");
  const username = form.elements.username;

  if (welcomeTitle) welcomeTitle.textContent = t.welcome;
  if (welcomeContinue) welcomeContinue.textContent = t.continue;
  if (menuTitle) menuTitle.textContent = t.title;
  if (menuDescription) menuDescription.textContent = t.description;
  if (username) username.placeholder = t.username;

  const submitButton = document.getElementById("submitBtn");
  if (submitButton) submitButton.textContent = t.submit;
}

document.getElementById("welcomeContinue").addEventListener("click", () => {
  showPage(languagePage);
});

document.querySelectorAll(".language-option").forEach(button => {
  button.addEventListener("click", async () => {
    applyLanguage(button.dataset.language);
    showPage(accountPage);

    const authenticated = await loadCustomerDashboard();

    if (authenticated) {
      showPage(homePage);
    }
  });
});

function updatePrice() {
  const amount = fatalPrices[Number(days.value)];
  priceDisplay.textContent = amount == null ? "Unavailable" : peso(amount);
}

function updateDays() {
  const availableDays = [1, 7, 15, 30];
  const previousValue = Number(days.value);

  days.replaceChildren();

  availableDays.forEach(duration => {
    const option = document.createElement("option");
    option.value = String(duration);
    option.textContent = duration + (duration === 1 ? " Day" : " Days");
    days.appendChild(option);
  });

  days.value = availableDays.includes(previousValue)
    ? String(previousValue)
    : "1";

  updatePrice();
}

function enterSelectedMenu() {
  menuType = "FATAL";

  document.getElementById("menuTitle").textContent = "FATAL MENU";
  document.getElementById("menuDescription").textContent =
    translations[currentLanguage].description;

  if (deviceField) deviceField.hidden = true;
  if (devices) {
    devices.value = "1";
    devices.disabled = true;
  }

  updateDays();
  showPage(packagePage);
}

startOrder.addEventListener("click", async () => {
  if (!customerAuthenticated) {
    showPage(accountPage);
    const authenticated = await loadCustomerDashboard();

    if (!authenticated) return;
  }

  enterSelectedMenu();
});

document.getElementById("backToMenu").addEventListener("click", () => {
  showPage(homePage);
});

days.addEventListener("change", updatePrice);

async function getCsrf() {
  const response = await fetch("/api/csrf");

  if (!response.ok) {
    throw new Error("Cannot get security token.");
  }

  const data = await response.json();
  csrfToken = data.csrfToken || data.token || "";

  return csrfToken;
}

async function copyText(value, button) {
  if (!value) {
    alert("No payment details available.");
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    const original = button.textContent;
    button.textContent = "COPIED!";
    setTimeout(() => button.textContent = original, 1500);
  } catch {
    alert("Copy failed. Please copy manually.");
  }
}

function updatePaymentMethod() {
  const method = paymentMethod.value;

  gcashPayment.hidden = method !== "GCash";
  usdtPayment.hidden = method !== "USDT";
}

paymentMethod.addEventListener("change", updatePaymentMethod);

async function loadStore() {
  try {
    const response = await fetch("/api/public");

    if (!response.ok) {
      throw new Error("Cannot load store settings.");
    }

    const data = await response.json();

    if (data.fatalPrices) {
      fatalPrices = data.fatalPrices;
    }

    usdtWalletAddress = data.usdtWallet || "";

    const gcashNameEl = document.getElementById("gcashName");
    const gcashNumberEl = document.getElementById("gcashNumber");
    const copyNameBtn = document.getElementById("copyGcashName");
    const copyNumberBtn = document.getElementById("copyGcashNumber");
    const downloadQr = document.getElementById("downloadQr");
    const walletElement = document.getElementById("usdtWallet");
    const copyWalletBtn = document.getElementById("copyUsdtWallet");

    if (gcashNameEl) gcashNameEl.textContent = data.gcashName || "Not set";
    if (gcashNumberEl) gcashNumberEl.textContent = data.gcashNumber || "Not set";

    if (walletElement) {
      walletElement.textContent = usdtWalletAddress || "Binance ID not set by admin.";
    }

    if (copyNameBtn) {
      copyNameBtn.onclick = () => copyText(data.gcashName, copyNameBtn);
    }

    if (copyNumberBtn) {
      copyNumberBtn.onclick = () => copyText(data.gcashNumber, copyNumberBtn);
    }

    if (copyWalletBtn) {
      copyWalletBtn.onclick = () => copyText(usdtWalletAddress, copyWalletBtn);
    }

    if (downloadQr && data.qrUrl) {
      downloadQr.href = data.qrUrl;
      downloadQr.hidden = false;
    } else if (downloadQr) {
      downloadQr.hidden = true;
    }

    if (data.qrUrl) {
      const img = document.createElement("img");
      img.src = "/gcash-qr.jpg";
      img.alt = "GCash payment QR";
      qrContainer.replaceChildren(img);
    } else {
      qrContainer.textContent = "GCash QR is not yet uploaded by the admin.";
    }

    const videoContainer = document.getElementById("tutorialVideoContainer");
    const resourceList = document.getElementById("resourceList");
    const apkContainer = document.getElementById("apkDownloadContainer");

    const tutorialTikTokUrl = String(data.tutorialTikTokUrl || "").trim();
    const validHttps = url => /^https:\/\/[^\s]+$/i.test(url);
    const validTikTok = url =>
      /^https:\/\/(?:(?:www|m)\.)?tiktok\.com\//i.test(url) ||
      /^https:\/\/(?:vm|vt)\.tiktok\.com\//i.test(url);

    // TIKTOK VIDEO GUIDE
    if (videoContainer) {
      videoContainer.replaceChildren();

      if (validTikTok(tutorialTikTokUrl)) {
        const tutorialLink = document.createElement("a");
        tutorialLink.className = "tutorial-tiktok-link";
        tutorialLink.href = tutorialTikTokUrl;
        tutorialLink.target = "_blank";
        tutorialLink.rel = "noopener noreferrer";

        const icon = document.createElement("span");
        icon.className = "tutorial-tiktok-icon";
        icon.textContent = "\u266A";

        const label = document.createElement("span");
        label.textContent = "WATCH ON TIKTOK";

        tutorialLink.append(icon, label);
        videoContainer.appendChild(tutorialLink);
      }
    }

    // OPTIONAL RESOURCE LINKS
    if (resourceList) {
      resourceList.replaceChildren();

      for (let i = 1; i <= 3; i++) {
        const title = String(data["resource" + i + "Title"] || "").trim();
        const url = String(data["resource" + i + "Url"] || "").trim();

        if (!title || !validHttps(url)) continue;

        const link = document.createElement("a");
        link.className = "resource-download";
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "DOWNLOAD " + title;

        resourceList.appendChild(link);
      }
    }

    // APK DOWNLOAD CARDS
    if (apkContainer) {
      apkContainer.replaceChildren();

      for (let i = 1; i <= 3; i++) {
        const apkUrl = String(
          data["apk" + i + "Url"] || (i === 1 ? data.apkUrl : "")
        ).trim();

        const apkTitle = String(
          data["apk" + i + "Title"] ||
          (i === 1 ? data.apkTitle || "FATAL MENU APK" : "FATAL MENU APK " + i)
        ).trim();

        if (!validHttps(apkUrl)) continue;

        const card = document.createElement("div");
        card.className = "apk-card";

        const fileIcon = document.createElement("div");
        fileIcon.className = "apk-file-icon";
        fileIcon.textContent = "APK";

        const details = document.createElement("div");
        details.className = "apk-file-details";

        const title = document.createElement("div");
        title.className = "apk-file-title";
        title.textContent = apkTitle;

        const status = document.createElement("div");
        status.className = "apk-file-status";
        status.textContent = "ANDROID APPLICATION";

        details.append(title, status);

        const download = document.createElement("a");
        download.className = "apk-download";
        download.href = apkUrl;
        download.target = "_blank";
        download.rel = "noopener noreferrer";
        download.textContent = "DOWNLOAD APK";

        card.append(fileIcon, details, download);
        apkContainer.appendChild(card);
      }
    }
    const groupLink = document.getElementById("groupLink");
    if (groupLink) {
      groupLink.href = data.telegramUrl || "#";
    }

    const contactAdminBtn = document.getElementById("contactAdminBtn");
    if (contactAdminBtn) {
      contactAdminBtn.href = data.contactUrl || "#";
    }

    if (data.siteName) {
      document.title = data.siteName;
    }

    updatePrice();

  } catch (error) {
    qrContainer.textContent = error.message;
  }
}

document.getElementById("continuePayment").addEventListener("click", () => {
  if (!form.reportValidity()) return;

  const amount = fatalPrices[Number(days.value)];

  if (amount == null) {
    alert("This package is currently unavailable.");
    return;
  }

  const username = form.elements.username.value.trim();

  paymentSummary.textContent =
    "Menu: FATAL MENU" +
    " | Username: " + username +
    " | Duration: " + days.value + " Days" +
    " | Total: " + peso(amount);

  result.textContent = "";
  paymentMethod.value = "GCash";
  updatePaymentMethod();
  showPage(paymentPage);
});

document.getElementById("backToPackage").addEventListener("click", () => {
  showPage(packagePage);
});

document.getElementById("submitBtn").addEventListener("click", async () => {
  const referenceNumber = referenceInput.value.trim();
  const proof = proofInput.files[0];
  const selectedPayment = paymentMethod.value;

  if (!["GCash", "USDT"].includes(selectedPayment)) {
    result.textContent = "Please select a valid payment method.";
    return;
  }

  if (selectedPayment === "USDT" && !usdtWalletAddress) {
    result.textContent = "Binance ID is not set. Please contact the admin.";
    return;
  }


  if (!proof) {
    result.textContent = "Please upload your payment screenshot.";
    return;
  }

  if (!proof.type.startsWith("image/")) {
    result.textContent = "Please upload an image file.";
    return;
  }

  if (proof.size > 5 * 1024 * 1024) {
    result.textContent = "Image must be 5 MB or smaller.";
    return;
  }

  const amount = fatalPrices[Number(days.value)];

  if (amount == null) {
    result.textContent = "This package is unavailable.";
    return;
  }

  const button = document.getElementById("submitBtn");
  button.disabled = true;
  button.textContent = "SUBMITTING...";
  result.textContent = "";

  try {
    if (!csrfToken) await getCsrf();

    const formData = new FormData();

    formData.append("username", form.elements.username.value.trim());
    formData.append("menuType", "FATAL");
    formData.append("devices", "1");
    formData.append("days", days.value);
    formData.append("paymentMethod", selectedPayment);
    formData.append("referenceNumber", referenceNumber);
    formData.append("proof", proof);

    let response = await fetch("/api/orders", {
      method: "POST",
      headers: { "x-csrf-token": customerCsrfToken },
      body: formData
    });

    if (response.status === 403) {
      await getCsrf();

      response = await fetch("/api/orders", {
        method: "POST",
        headers: { "x-csrf-token": customerCsrfToken },
        body: formData
      });
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Order submission failed.");
    }

    currentOrderId = data.orderId || data.id || "";

    if (!currentOrderId) {
      throw new Error("Order submitted, but no Order ID was returned.");
    }

    document.getElementById("confirmationOrderId").textContent = currentOrderId;
    trackId.value = currentOrderId;

    form.reset();
    referenceInput.value = "";
    proofInput.value = "";
    paymentMethod.value = "GCash";
    updatePaymentMethod();
    updateDays();

    showPage(confirmationPage);

    const downloadBtn = document.getElementById("downloadReceiptBtn");

    if (downloadBtn) {
      downloadBtn.disabled = false;
      downloadBtn.textContent = "DOWNLOAD RECEIPT";
      downloadBtn.onclick = () => downloadOrderReceipt(currentOrderId, downloadBtn);
    }

    const copyBtn = document.getElementById("copyOrderIdBtn");

    if (copyBtn) {
      copyBtn.onclick = async () => {
        await copyText(currentOrderId, copyBtn);
      };
    }

  } catch (error) {
    result.textContent = error.message;

  } finally {
    button.disabled = false;
    button.textContent = translations[currentLanguage].submit;
  }
});

async function downloadOrderReceipt(id, button) {
  if (!id) return;

  button.disabled = true;
  button.textContent = "PREPARING RECEIPT...";

  try {
    const response = await fetch(
      "/api/orders/" + encodeURIComponent(id) + "/receipt"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Cannot generate receipt.");
    }

    if (!window.H2WOReceipt) {
      throw new Error("Receipt generator not loaded.");
    }

    const canvas = document.createElement("canvas");
    await window.H2WOReceipt.render(data, canvas);
    window.H2WOReceipt.download(canvas, data);
    button.textContent = "DOWNLOAD RECEIPT";

  } catch (error) {
    alert(error.message);
    button.textContent = "TRY AGAIN";

  } finally {
    button.disabled = false;
  }
}

document.getElementById("trackOrderBtn").addEventListener("click", () => {
  trackingPanel.hidden = false;
  trackId.value = currentOrderId;

  trackingPanel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  if (currentOrderId) checkOrder(currentOrderId);
});

async function checkOrder(id) {
  if (!id) {
    trackResult.textContent = "Enter your Order ID.";
    return;
  }

  trackResult.textContent = "Checking order...";

  try {
    const response = await fetch(
      "/api/orders/" + encodeURIComponent(id) + "/status"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Order not found.");
    }

    trackResult.replaceChildren();

    const statusText = document.createElement("p");
    statusText.textContent = "ORDER STATUS: " + (data.status || "UNKNOWN");
    trackResult.appendChild(statusText);

    const paymentText = document.createElement("p");
    paymentText.textContent = data.paid
      ? "PAYMENT STATUS: VERIFIED"
      : "PAYMENT STATUS: NOT YET VERIFIED";
    trackResult.appendChild(paymentText);

    const receiptButton = document.createElement("button");
    receiptButton.type = "button";
    receiptButton.textContent = "DOWNLOAD RECEIPT";
    trackResult.appendChild(receiptButton);

    receiptButton.addEventListener("click", () => {
      downloadOrderReceipt(id, receiptButton);
    });

  } catch (error) {
    trackResult.textContent = error.message;
  }
}

document.getElementById("homeTrackOrderBtn").addEventListener("click", () => {
  showPage(homePage);
  trackingPanel.hidden = false;
  trackId.value = "";
  trackResult.textContent = "";
  trackingPanel.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.getElementById("trackBtn").addEventListener("click", () => {
  checkOrder(trackId.value.trim());
});

trackingPanel.hidden = true;

const passwordResetToken = new URLSearchParams(window.location.search).get("resetToken");

if (passwordResetToken) {
  showPage(accountPage);
  showCustomerResetPassword();
} else if (welcomePage && languagePage) {
  showPage(welcomePage);
} else {
  showPage(homePage);
}

updatePaymentMethod();
getCsrf().catch(error => console.error(error));
loadStore();





// ===== FATAL MENU SIDEBAR CONTROLS =====
(() => {
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const sidebarItems = document.querySelectorAll("[data-sidebar-page]");
  const tutorialReturnToHome = { value: false };

  if (!sidebarToggle || !sidebarOverlay) {
    console.error("Sidebar elements not found.");
    return;
  }

  function closeSidebar() {
    document.body.classList.remove("sidebar-mobile-open");
  }

  function setActiveSidebar(page) {
    sidebarItems.forEach(item => {
      item.classList.toggle(
        "active",
        item.dataset.sidebarPage === page
      );
    });
  }

  sidebarToggle.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 850px)").matches) {
      document.body.classList.toggle("sidebar-mobile-open");
    } else {
      document.body.classList.toggle("sidebar-expanded");
    }
  });

  sidebarOverlay.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSidebar();
  });

  // Show sidebar after language selection
  document.querySelectorAll(".language-option").forEach(button => {
    button.addEventListener("click", () => {
      document.body.classList.add("sidebar-ready");
      document.body.classList.remove("sidebar-expanded");
      setActiveSidebar("home");
    });
  });

  sidebarItems.forEach(item => {
    item.addEventListener("click", async () => {
      const page = item.dataset.sidebarPage;

      closeSidebar();

      if (page !== "account" && !customerAuthenticated) {
        showPage(accountPage);
        const authenticated = await loadCustomerDashboard();

        if (!authenticated) {
          setActiveSidebar("account");
          return;
        }
      }

      if (page === "home") {
        binanceTutorial.hidden = true;
        trackingPanel.hidden = true;
        showPage(homePage);
      }

      if (page === "packages") {
        binanceTutorial.hidden = true;
        trackingPanel.hidden = true;
        enterSelectedMenu();
      }

      if (page === "tutorials") {
        trackingPanel.hidden = true;
        binanceTutorial.hidden = true;
        paymentPage.hidden = true;
        showPage(tutorialsPage);
      }

      if (page === "account") {
        binanceTutorial.hidden = true;
        trackingPanel.hidden = true;
        showPage(accountPage);
        loadCustomerDashboard();
      }

      if (page === "keys") {
        binanceTutorial.hidden = true;
        trackingPanel.hidden = true;
        showPage(accessKeysPage);
        loadCustomerDashboard();
      }

      if (page === "tracking") {
        binanceTutorial.hidden = true;
        showPage(homePage);
        homePage.hidden = true;
        trackingPanel.hidden = false;
        trackId.value = "";
        trackResult.textContent = "";
        trackingPanel.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }

      setActiveSidebar(page);
    });
  });

  if (closeBinanceTutorial) {
    closeBinanceTutorial.addEventListener("click", () => {
      if (tutorialReturnToHome.value) {
        tutorialReturnToHome.value = false;
        paymentPage.hidden = true;
        trackingPanel.hidden = true;
        showPage(homePage);
      }
    });
  }

})();

// CUSTOMER ACCOUNT FUNCTIONS
function customerMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message || "";
  element.classList.toggle("error", isError);
}

function customerElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value == null ? "" : String(value);
  return element;
}

function customerDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function showCustomerLogin() {
  customerAuthPanel.hidden = false;
  customerDashboard.hidden = true;
  customerLoginForm.hidden = false;
  customerRegisterForm.hidden = true;
  document.getElementById("customerForgotPasswordForm").hidden = true;
  document.getElementById("customerResetPasswordForm").hidden = true;
  customerMessage(customerAuthMessage, "");
}

function showCustomerRegister() {
  customerAuthPanel.hidden = false;
  customerDashboard.hidden = true;
  customerLoginForm.hidden = true;
  customerRegisterForm.hidden = false;
  document.getElementById("customerForgotPasswordForm").hidden = true;
  document.getElementById("customerResetPasswordForm").hidden = true;
  customerMessage(customerAuthMessage, "");
}

function showCustomerForgotPassword() {
  customerAuthPanel.hidden = false;
  customerDashboard.hidden = true;
  customerLoginForm.hidden = true;
  customerRegisterForm.hidden = true;
  document.getElementById("customerForgotPasswordForm").hidden = false;
  document.getElementById("customerResetPasswordForm").hidden = true;
  customerMessage(customerAuthMessage, "");
}

function showCustomerResetPassword() {
  customerAuthPanel.hidden = false;
  customerDashboard.hidden = true;
  customerLoginForm.hidden = true;
  customerRegisterForm.hidden = true;
  document.getElementById("customerForgotPasswordForm").hidden = true;
  document.getElementById("customerResetPasswordForm").hidden = false;
  customerMessage(customerAuthMessage, "");
}
function renderCustomerDashboard(data) {
  const customer = data.customer || {};
  document.getElementById("customerGreeting").textContent = "HELLO, " + (customer.displayName || "CUSTOMER") + "!";

  document.getElementById("customerDisplayName").textContent = customer.displayName || "Customer";
  document.getElementById("customerEmail").textContent = customer.email || "";
  document.getElementById("customerJoined").textContent = "Joined: " + customerDate(customer.createdAt);

  customerLoginHistory.replaceChildren();
  customerTransactions.replaceChildren();
  customerAccessKeys.replaceChildren();
  const accessKeysToggle = document.getElementById("accessKeysToggle");
  accessKeysToggle.replaceChildren();

  const transactions = data.transactions || [];
  const keys = transactions.filter(
    transaction => transaction.status === "APPROVED" && transaction.accessKey
  );

  if (!keys.length) {
    customerAccessKeys.append(
      customerElement("p", "muted", "No approved access keys yet.")
    );
  } else {
    const sortedKeys = keys.sort((a, b) =>
      new Date(b.accessKeySentAt || 0) - new Date(a.accessKeySentAt || 0)
    );
    const accessKeyCards = [];
    sortedKeys.forEach(transaction => {
      const keyText = String(transaction.accessKey);
      const card = customerElement("div", "access-key-card");

      const header = customerElement("div", "access-key-header");
      const order = customerElement(
        "strong",
        "access-key-order",
        "ORDER " + (transaction.transactionId || transaction.id)
      );
      const status = customerElement("span", "access-key-status status-approved", "APPROVED");
      header.append(order, status);

      const label = customerElement("p", "access-key-label", "YOUR ACCESS KEY");
      const keyBox = customerElement("div", "access-key-value", keyText);

      const copyButton = customerElement("button", "access-key-copy", "COPY ACCESS KEY");
      copyButton.type = "button";

      copyButton.addEventListener("click", async () => {
        copyButton.disabled = true;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(keyText);
          } else {
            const temporaryInput = document.createElement("textarea");
            temporaryInput.value = keyText;
            temporaryInput.setAttribute("readonly", "");
            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";
            document.body.appendChild(temporaryInput);
            temporaryInput.select();
            temporaryInput.setSelectionRange(0, temporaryInput.value.length);

            const copied = document.execCommand("copy");
            temporaryInput.remove();

            if (!copied) throw new Error("Copy failed");
          }

          copyButton.textContent = "COPIED!";
          copyButton.classList.add("copied");
        } catch (error) {
          copyButton.textContent = "COPY FAILED - SELECT KEY";
        } finally {
          copyButton.disabled = false;
          setTimeout(() => {
            copyButton.textContent = "COPY ACCESS KEY";
            copyButton.classList.remove("copied");
          }, 2200);
        }
      });

      const saved = customerElement(
        "p",
        "access-key-saved",
        "Key saved: " + customerDate(transaction.accessKeySentAt)
      );

      card.hidden = accessKeyCards.length >= 1;
      accessKeyCards.push(card);
      card.append(header, label, keyBox, copyButton, saved);
      customerAccessKeys.append(card);
    });
    if (accessKeyCards.length > 1) {
      const toggle = customerElement("button", "history-toggle", "SHOW ALL");
      toggle.type = "button";
      let expanded = false;
      toggle.addEventListener("click", () => {
        expanded = !expanded;
        accessKeyCards.forEach((card, index) => {
          card.hidden = !expanded && index >= 1;
        });
        toggle.textContent = expanded ? "SHOW LESS" : "SHOW ALL";
      });
      accessKeysToggle.append(toggle);
    }
  }
  function renderExpandableHistory(container, records, createRecord, emptyMessage, toggleTarget = null, initialLimit = 3) {
    container.replaceChildren();
    if (toggleTarget) toggleTarget.replaceChildren();

    if (!records.length) {
      container.append(customerElement("p", "muted", emptyMessage));
      return;
    }

    const cards = records.map((record, index) => {
      const card = createRecord(record);
      card.hidden = index >= initialLimit;
      container.append(card);
      return card;
    });

    if (records.length > initialLimit) {
      const toggle = customerElement("button", "history-toggle", "SHOW ALL");
      toggle.type = "button";
      let expanded = false;

      toggle.addEventListener("click", () => {
        expanded = !expanded;
        cards.forEach((card, index) => {
          card.hidden = !expanded && index >= initialLimit;
        });
        toggle.textContent = expanded ? "SHOW LESS" : "SHOW ALL";
      });

      (toggleTarget || container).append(toggle);
    }
  }

  renderExpandableHistory(
    customerTransactions,
    transactions,
    transaction => {
      const card = customerElement("div", "account-record");
      card.append(
        customerElement("strong", "", "Order " + (transaction.transactionId || transaction.id)),
        customerElement("p", "", "Username: " + (transaction.username || "N/A")),
        customerElement("p", "", "Duration: " + (transaction.days || "N/A") + " days"),
        customerElement("p", "", "Amount: " + (transaction.amount ?? "N/A")),
        customerElement("p", "", "Payment: " + (transaction.paymentMethod || "N/A")),
        customerElement("p", "account-order-status status-" + String(transaction.status || "PENDING").toLowerCase(), "Status: " + (transaction.status || "PENDING")),
        customerElement("p", "muted", "Created: " + customerDate(transaction.createdAt))
      );
      return card;
    },
    "No transactions found.",
    document.getElementById("transactionHistoryToggle"),
    1
  );

  const history = data.loginHistory || [];

  renderExpandableHistory(
    customerLoginHistory,
    history,
    entry => customerElement("p", "account-record",
      (entry.method || "LOGIN") + " - " + customerDate(entry.loggedInAt)
    ),
    "No login history found.",
    document.getElementById("loginHistoryToggle"),
    1
  );


  customerCsrfToken = data.csrfToken || customerCsrfToken;
  customerAuthenticated = true;
  customerAuthPanel.hidden = true;
  customerDashboard.hidden = false;
  customerMessage(customerDashboardMessage, "");
}

async function loadCustomerDashboard() {
  try {
    const response = await fetch("/api/customer/dashboard", {
      cache: "no-store",
      credentials: "same-origin"
    });

    if (response.status === 401) {
      customerCsrfToken = "";
      customerAuthenticated = false;
      showCustomerRegister();
      return false;
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load your account.");

    renderCustomerDashboard(data);
    customerAuthenticated = true;
    return true;
  } catch (error) {
    customerAuthenticated = false;
    showCustomerRegister();
    customerMessage(customerAuthMessage, error.message, true);
    return false;
  }
}

async function submitCustomerAuth(event, mode) {
  event.preventDefault();

  const isRegister = mode === "register";
  const email = document.getElementById(
    isRegister ? "customerRegisterEmail" : "customerLoginEmail"
  ).value.trim();

  const password = document.getElementById(
    isRegister ? "customerRegisterPassword" : "customerLoginPassword"
  ).value;

  const payload = { email, password };

  if (isRegister) {
    payload.displayName = document.getElementById("customerRegisterName").value.trim();
  }

  const submitButton = event.submitter;
  if (submitButton) submitButton.disabled = true;

  customerMessage(customerAuthMessage, "Please wait...");

  try {
    if (!csrfToken) await getCsrf();

    const response = await fetch(
      isRegister ? "/api/customer/register" : "/api/customer/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken
        },
        credentials: "same-origin",
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Authentication failed.");

    customerCsrfToken = data.csrfToken || "";
    customerLoginForm.reset();
    customerRegisterForm.reset();

    const authenticated = await loadCustomerDashboard();
    if (authenticated) showPage(homePage);
  } catch (error) {
    customerMessage(customerAuthMessage, error.message, true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

document.querySelectorAll(
  "#customerLoginPassword, #customerRegisterPassword, #customerNewPassword, #customerConfirmPassword"
).forEach(input => {
  if (input.parentElement?.classList.contains("password-field")) return;

  const wrapper = document.createElement("div");
  wrapper.className = "password-field";
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "password-toggle";

  const eyeOpen = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const eyeClosed = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>';

  const updateIcon = () => {
    const showing = input.type === "text";
    toggle.innerHTML = showing ? eyeOpen : eyeClosed;
    toggle.setAttribute("aria-label", showing ? "Hide password" : "Show password");
    toggle.title = showing ? "Hide password" : "Show password";
  };

  updateIcon();

  toggle.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    updateIcon();
  });

  wrapper.appendChild(toggle);
});
customerLoginForm?.addEventListener("submit", event => submitCustomerAuth(event, "login"));
customerRegisterForm?.addEventListener("submit", event => submitCustomerAuth(event, "register"));

document.getElementById("customerShowLogin")?.addEventListener("click", showCustomerLogin);
document.getElementById("customerShowRegister")?.addEventListener("click", showCustomerRegister);
document.getElementById("customerShowForgotPassword")?.addEventListener("click", showCustomerForgotPassword);
document.getElementById("customerBackToLogin")?.addEventListener("click", showCustomerLogin);
document.getElementById("customerResetBackToLogin")?.addEventListener("click", showCustomerLogin);

document.getElementById("customerForgotPasswordForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const button = event.submitter;
  const email = document.getElementById("customerForgotEmail").value.trim();

  try {
    if (button) button.disabled = true;
    customerMessage(customerAuthMessage, "Sending password reset email...");

    if (!csrfToken) await getCsrf();

    const response = await fetch("/api/customer/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken
      },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ email })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to send reset email.");

    customerMessage(customerAuthMessage, data.message || "If the account is eligible, a reset link will be sent.");
    form.reset();
  } catch (error) {
    customerMessage(customerAuthMessage, error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
});

document.getElementById("customerResetPasswordForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const button = event.submitter;
  const token = new URLSearchParams(window.location.search).get("resetToken") || "";
  const password = document.getElementById("customerNewPassword").value;
  const confirmPassword = document.getElementById("customerConfirmPassword").value;

  if (!token) {
    customerMessage(customerAuthMessage, "Invalid or missing reset link. Request a new one.", true);
    return;
  }

  if (password.length < 8 || password.length > 128) {
    customerMessage(customerAuthMessage, "Password must be 8 to 128 characters.", true);
    return;
  }

  if (password !== confirmPassword) {
    customerMessage(customerAuthMessage, "Passwords do not match.", true);
    return;
  }

  try {
    if (button) button.disabled = true;
    customerMessage(customerAuthMessage, "Updating your password...");

    if (!csrfToken) await getCsrf();

    const response = await fetch("/api/customer/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken
      },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ token, password })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Password reset failed.");

    window.history.replaceState({}, document.title, window.location.pathname);
    form.reset();
    showCustomerLogin();
    customerMessage(customerAuthMessage, data.message || "Password updated. Please log in.");
  } catch (error) {
    customerMessage(customerAuthMessage, error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
});
document.getElementById("customerLogout")?.addEventListener("click", async () => {
  try {
    const response = await fetch("/api/customer/logout", {
      method: "POST",
      headers: { "X-CSRF-Token": customerCsrfToken },
      credentials: "same-origin"
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Logout failed.");

    customerCsrfToken = "";
    customerAuthenticated = false;
    showPage(accountPage);
    showCustomerLogin();
    customerMessage(customerAuthMessage, "You have logged out.");
  } catch (error) {
    customerMessage(customerDashboardMessage, error.message, true);
  }
});

// GOOGLE CUSTOMER SIGN-IN
async function handleGoogleCredential(response) {
  if (!response || !response.credential) {
    customerMessage(customerAuthMessage, "Google did not return a valid sign-in credential.", true);
    return;
  }

  const button = document.getElementById("googleSignInButton");
  if (button) button.style.pointerEvents = "none";

  customerMessage(customerAuthMessage, "Verifying your Google account...");

  try {
    if (!csrfToken) await getCsrf();

    const result = await fetch("/api/customer/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken
      },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ idToken: response.credential })
    });

    const data = await result.json();

    if (!result.ok) {
      throw new Error(data.error || "Google sign-in failed.");
    }

    customerCsrfToken = data.csrfToken || "";
    customerLoginForm.reset();
    customerRegisterForm.reset();

    const authenticated = await loadCustomerDashboard();
    if (authenticated) showPage(homePage);
  } catch (error) {
    customerMessage(customerAuthMessage, error.message, true);
  } finally {
    if (button) button.style.pointerEvents = "";
  }
}

async function initializeGoogleSignIn() {
  const section = document.getElementById("googleSignInSection");
  const button = document.getElementById("googleSignInButton");

  if (!section || !button) return;

  try {
    const configResponse = await fetch("/api/customer/google-config", {
      cache: "no-store",
      credentials: "same-origin"
    });

    if (!configResponse.ok) return;

    const config = await configResponse.json();
    const clientId = String(config.clientId || "").trim();

    if (!clientId) return;

    section.hidden = false;

    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      await new Promise((resolve, reject) => {
        const existingScript = document.querySelector(
          'script[data-google-identity="true"]'
        );

        if (existingScript) {
          existingScript.addEventListener("load", resolve, { once: true });
          existingScript.addEventListener("error", reject, { once: true });
          return;
        }

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.dataset.googleIdentity = "true";
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      throw new Error("Google sign-in library did not load.");
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleGoogleCredential,
      auto_select: false,
      cancel_on_tap_outside: true
    });

    button.replaceChildren();

    window.google.accounts.id.renderButton(button, {
      type: "standard",
      theme: "filled_black",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: 280
    });
  } catch (error) {
    section.hidden = true;
    console.error("Google sign-in initialization failed:", error);
  }
}

initializeGoogleSignIn();

// Show sidebar immediately on page load
document.body.classList.add('sidebar-ready');
