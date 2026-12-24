const form = document.getElementById("orderForm");
const devices = document.getElementById("devices");
const days = document.getElementById("days");
const priceDisplay = document.getElementById("price");

const welcomePage = document.getElementById("welcomePage");
const languagePage = document.getElementById("languagePage");
const homePage = document.getElementById("homePage");
const packagePage = document.getElementById("packagePage");
const paymentPage = document.getElementById("paymentPage");
const confirmationPage = document.getElementById("confirmationPage");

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
    username: "Digite seu nome de usuário",
    duration: "Selecione a duração",
    payment: "MÉTODO DE PAGAMENTO",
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
  [welcomePage, languagePage, homePage, packagePage, paymentPage, confirmationPage]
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
  button.addEventListener("click", () => {
    applyLanguage(button.dataset.language);
    showPage(homePage);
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

startOrder.addEventListener("click", enterSelectedMenu);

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
      img.src = data.qrUrl;
      img.alt = "GCash payment QR";
      qrContainer.replaceChildren(img);
    } else {
      qrContainer.textContent = "GCash QR is not yet uploaded by the admin.";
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
      headers: { "x-csrf-token": csrfToken },
      body: formData
    });

    if (response.status === 403) {
      await getCsrf();

      response = await fetch("/api/orders", {
        method: "POST",
        headers: { "x-csrf-token": csrfToken },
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

if (welcomePage && languagePage) {
  showPage(welcomePage);
} else {
  showPage(homePage);
}

updatePaymentMethod();
getCsrf().catch(error => console.error(error));
loadStore();
