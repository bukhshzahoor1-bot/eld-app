/* ============================================================
   ACTIVATION GATE — one-time email + unique code check, backed
   by Firebase Firestore, that runs BEFORE the normal
   username/password login screen. Once a code is successfully
   activated on a device, it is locked to that device (a random
   ID stored in localStorage) and cannot be reused elsewhere.

   This file does not touch the existing username/password login
   system at all — it only decides whether to show that screen.
   ============================================================ */

const ACTIVATION_STORAGE_KEY = "elds_activation_v1";
const DEVICE_ID_STORAGE_KEY = "elds_device_id_v1";

function getOrCreateDeviceId() {
  let id = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (!id) {
    id = "dev-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
  }
  return id;
}

function isFirebaseConfigured() {
  return typeof FIREBASE_CONFIG !== "undefined" &&
    FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY" &&
    FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.projectId !== "YOUR_PROJECT_ID";
}

let _fbApp = null;
let _fbDb = null;
function ensureFirebaseInit() {
  if (_fbDb) return _fbDb;
  if (typeof firebase === "undefined") return null;
  _fbApp = firebase.initializeApp(FIREBASE_CONFIG);
  _fbDb = firebase.firestore();
  return _fbDb;
}

function showActivationScreen() {
  document.getElementById("activationScreen").classList.remove("hidden");
  document.getElementById("loginScreen").classList.add("hidden");
}

function hideActivationScreen() {
  document.getElementById("activationScreen").classList.add("hidden");
}

function setActivationError(msg) {
  const el = document.getElementById("activationError");
  if (el) el.textContent = msg || "";
}

// Entry point — called once from index.html instead of calling
// App.init() directly. Decides whether the activation form needs to
// be shown, and only starts the real app (App.init()) once activation
// has succeeded (or was already done previously on this device).
async function initActivationGate() {
  const saved = localStorage.getItem(ACTIVATION_STORAGE_KEY);
  if (saved) {
    // Already activated on this device previously — go straight to the app.
    hideActivationScreen();
    App.init();
    return;
  }
  showActivationScreen();

  if (!isFirebaseConfigured()) {
    setActivationError(
      "Activation is not set up yet. The app owner needs to add their Firebase project keys in js/firebase-config.js (see FIREBASE_SETUP.md)."
    );
    const btn = document.getElementById("activationSubmitBtn");
    if (btn) btn.disabled = true;
  }
}

async function submitActivationCode(event) {
  event.preventDefault();
  setActivationError("");

  if (!isFirebaseConfigured()) {
    setActivationError("Activation is not configured yet. Please contact the app administrator.");
    return;
  }

  const email = document.getElementById("activationEmail").value.trim().toLowerCase();
  const code = document.getElementById("activationCode").value.trim();
  const btn = document.getElementById("activationSubmitBtn");

  if (!email || !code) {
    setActivationError("Please enter both your email and your access code.");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Checking…";

  try {
    const db = ensureFirebaseInit();
    if (!db) {
      setActivationError("Could not reach the activation service. Check your internet connection and try again.");
      return;
    }

    const docRef = db.collection("accessCodes").doc(code);
    const snap = await docRef.get();

    if (!snap.exists) {
      setActivationError("That access code was not found. Please check it and try again.");
      return;
    }

    const data = snap.data();

    if (data.active === false) {
      setActivationError("This access code has been deactivated. Please contact the app administrator.");
      return;
    }

    if ((data.email || "").trim().toLowerCase() !== email) {
      setActivationError("This access code is not registered to that email address.");
      return;
    }

    const deviceId = getOrCreateDeviceId();

    if (data.deviceId && data.deviceId !== deviceId) {
      setActivationError("This access code has already been activated on another device. Each code can only be used on one device. Please contact the app administrator if you need a new code.");
      return;
    }

    if (!data.deviceId) {
      // First-ever activation of this code — lock it to this device.
      await docRef.update({
        deviceId: deviceId,
        activatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    localStorage.setItem(ACTIVATION_STORAGE_KEY, JSON.stringify({ email, code, activatedAt: Date.now() }));
    hideActivationScreen();
    App.init();
  } catch (err) {
    console.error(err);
    setActivationError("Something went wrong while checking your code. Please try again.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Activate";
  }
}
