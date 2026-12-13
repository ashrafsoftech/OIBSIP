const dashboard = document.getElementById("dashboard");

function guard() {
  const session = getSession();
  if (!session) {
    // Not logged in: send them to the login page
    location.replace("index.html");
    return null;
  }
  return session;
}

function showDashboard() {
  const session = guard();
  if (!session) return;

  const user = findUser(session.email);
  if (!user) {
    // The account no longer exists
    endSession();
    location.replace("index.html");
    return;
  }

  document.getElementById("user-name").textContent = user.name;
  document.getElementById("user-email").textContent = user.email;
  document.getElementById("member-since").textContent = formatDateTime(user.createdAt);
  document.getElementById("session-start").textContent = formatDateTime(session.loggedInAt);
  dashboard.hidden = false; // only reveal the page after the check passes
}

document.getElementById("logout-btn").addEventListener("click", () => {
  endSession();
  location.replace("index.html");
});

// Re-check when the page is restored with the browser Back button
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    dashboard.hidden = true;
    showDashboard();
  }
});

showDashboard();