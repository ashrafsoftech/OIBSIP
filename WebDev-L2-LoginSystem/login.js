// Already logged in? Go straight to the dashboard.
if (getSession()) location.replace("dashboard.html");

const form = document.getElementById("login-form");
const message = document.getElementById("message");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitBtn = form.querySelector("button[type='submit']");

setupPasswordToggle(document.getElementById("toggle-password"), passwordInput);

// Message after a successful registration
if (new URLSearchParams(location.search).get("registered") === "1") {
  showMessage(message, "Account created. Please log in.", "success");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  message.hidden = true;

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  // No empty submissions
  if (!email || !password) {
    showMessage(message, "Please enter your email and password.", "error");
    return;
  }

  submitBtn.disabled = true;
  try {
    const user = findUser(email);
    // Hash the typed password with the saved salt and compare the hashes
    const attempt = user ? await hashPassword(password, user.salt) : null;

    if (!user || attempt !== user.hash) {
      // Same message either way, so we never reveal which field was wrong
      showMessage(message, "Incorrect email or password.", "error");
      submitBtn.disabled = false;
      return;
    }

    startSession(user);
    location.replace("dashboard.html");
  } catch (err) {
    submitBtn.disabled = false;
    showMessage(message, err.message || "Something went wrong. Please try again.", "error");
  }
});