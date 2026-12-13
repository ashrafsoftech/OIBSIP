// Already logged in? Go straight to the dashboard.
if (getSession()) location.replace("dashboard.html");

const form = document.getElementById("register-form");
const message = document.getElementById("message");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm");
const ruleLength = document.getElementById("rule-length");
const ruleNumber = document.getElementById("rule-number");
const submitBtn = form.querySelector("button[type='submit']");

setupPasswordToggle(document.getElementById("toggle-password"), passwordInput);

// Live checklist while typing the password
passwordInput.addEventListener("input", () => {
  const rules = passwordRules(passwordInput.value);
  ruleLength.classList.toggle("ok", rules.length);
  ruleNumber.classList.toggle("ok", rules.number);
});

function markInvalid(...inputs) {
  [nameInput, emailInput, passwordInput, confirmInput].forEach((i) => i.classList.remove("invalid"));
  inputs.forEach((i) => i.classList.add("invalid"));
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  message.hidden = true;
  markInvalid();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const confirm = confirmInput.value;

  // 1. No empty fields
  if (!name || !email || !password || !confirm) {
    showMessage(message, "Please fill in all fields.", "error");
    return;
  }

  // 2. Email format
  if (!isValidEmail(email)) {
    markInvalid(emailInput);
    showMessage(message, "Please enter a valid email address.", "error");
    return;
  }

  // 3. Password rules: 8+ characters and at least 1 number
  const rules = passwordRules(password);
  if (!rules.length || !rules.number) {
    markInvalid(passwordInput);
    showMessage(message, "Password must be at least 8 characters and include a number.", "error");
    return;
  }

  // 4. Passwords match
  if (password !== confirm) {
    markInvalid(confirmInput);
    showMessage(message, "Passwords do not match.", "error");
    return;
  }

  // 5. Duplicate check
  if (findUser(email)) {
    markInvalid(emailInput);
    showMessage(message, "An account with this email already exists.", "error");
    return;
  }

  // 6. Hash the password and save the user (never the plain password)
  submitBtn.disabled = true;
  try {
    const salt = randomSalt();
    const hash = await hashPassword(password, salt);

    const users = getUsers();
    users.push({ name, email, salt, hash, createdAt: Date.now() });
    saveUsers(users);

    showMessage(message, "Account created! Redirecting to log in...", "success");
    setTimeout(() => location.replace("index.html?registered=1"), 1200);
  } catch (err) {
    submitBtn.disabled = false;
    showMessage(message, err.message || "Something went wrong. Please try again.", "error");
  }
});