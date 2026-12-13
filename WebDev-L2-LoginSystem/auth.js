// ----- Storage keys -----
const USERS_KEY = "oibsip-auth-users";      // all registered users (localStorage)
const SESSION_KEY = "oibsip-auth-session";  // the logged-in user (sessionStorage)

// ----- Users -----
function getUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUser(email) {
  const clean = email.trim().toLowerCase();
  return getUsers().find((u) => u.email === clean);
}

// ----- Password hashing (SHA-256 + random salt) -----
function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function hashPassword(password, salt) {
  if (!window.crypto || !crypto.subtle) {
    throw new Error("Hashing is not available. Open this page with Live Server (http://localhost).");
  }
  const data = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(digest));
}

// ----- Validation -----
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function passwordRules(password) {
  return {
    length: password.length >= 8,
    number: /\d/.test(password),
  };
}

// ----- Session -----
function startSession(user) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email: user.email, name: user.name, loggedInAt: Date.now() })
  );
}

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function endSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// ----- UI helpers -----
function showMessage(el, text, type) {
  el.textContent = text; // textContent keeps user input safe
  el.className = `message ${type}`;
  el.hidden = false;
}

function setupPasswordToggle(button, input) {
  button.addEventListener("click", () => {
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    button.textContent = hidden ? "Hide" : "Show";
  });
}

function formatDateTime(timestamp) {
  return new Date(timestamp).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}