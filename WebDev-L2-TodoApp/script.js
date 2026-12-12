// ----- DOM references -----
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const dueInput = document.getElementById("due-input");
const formError = document.getElementById("form-error");
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");
const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");
const alarmBanner = document.getElementById("alarm-banner");
const enableBtn = document.getElementById("enable-btn");
const notifyStatus = document.getElementById("notify-status");
const soundToggle = document.getElementById("sound-toggle");

// ----- State -----
const STORAGE_KEY = "oibsip-todo-tasks";
const SETTINGS_KEY = "oibsip-todo-settings";
const SNOOZE_MS = 5 * 60 * 1000;
const originalTitle = document.title;

let tasks = loadTasks();
let settings = loadSettings();
let editingId = null;
let ringingIds = [];
let alarmTimer = null;
let audioCtx = null;

// ----- Storage (localStorage) -----
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // Make older saved tasks compatible with the reminder fields
    return saved.map((t) => ({ ...t, dueAt: t.dueAt ?? null, notified: !!t.notified }));
  } catch {
    return [];
  }
}

function saveTasks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch {}
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return { sound: true, ...(saved || {}) };
  } catch {
    return { sound: true };
  }
}

function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
}

// ----- Helpers -----
function pad(n) { return String(n).padStart(2, "0"); }

function toInputValue(timestamp) {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function makeButton(label, action, className) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.dataset.action = action;
  btn.className = `btn ${className}`;
  return btn;
}

function makeTimeBox(label, timestamp, extraClass) {
  const box = document.createElement("div");
  box.className = "time-item" + (extraClass ? ` ${extraClass}` : "");

  const l = document.createElement("span");
  l.className = "time-label";
  l.textContent = label;

  const v = document.createElement("span");
  v.className = "time-value";
  v.textContent = formatDate(timestamp);

  const c = document.createElement("span");
  c.className = "time-clock";
  c.textContent = formatClock(timestamp);

  box.append(l, v, c);
  return box;
}

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

// ----- Rendering -----
function createTaskItem(task) {
  const li = document.createElement("li");
  const isOverdue = !task.completed && task.dueAt && task.dueAt <= Date.now();
  li.className = "task" + (task.completed ? " done" : "") + (isOverdue ? " overdue" : "");
  li.dataset.id = task.id;

  const main = document.createElement("div");
  main.className = "task-main";
  const actions = document.createElement("div");
  actions.className = "task-actions";

  if (editingId === task.id) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;
    editInput.setAttribute("aria-label", "Edit task");
    main.appendChild(editInput);

    const onKey = (e) => {
      if (e.key === "Enter") saveEdit(task.id, li);
      if (e.key === "Escape") { editingId = null; render(); }
    };
    editInput.addEventListener("keydown", onKey);

    if (!task.completed) {
      const editDue = document.createElement("input");
      editDue.type = "datetime-local";
      editDue.className = "edit-due";
      editDue.value = task.dueAt ? toInputValue(task.dueAt) : "";
      editDue.setAttribute("aria-label", "Reminder time");
      editDue.addEventListener("keydown", onKey);
      main.appendChild(editDue);
    }

    actions.append(
      makeButton("Save", "save", "save-btn"),
      makeButton("Cancel", "cancel", "cancel-btn")
    );
    setTimeout(() => { editInput.focus(); editInput.select(); }, 0);
  } else {
    // Task title
    const text = document.createElement("div");
    text.className = "task-text";
    text.textContent = task.text; // textContent keeps user input safe

    if (isOverdue) {
      const badge = document.createElement("span");
      badge.className = "overdue-badge";
      badge.textContent = "OVERDUE";
      text.appendChild(badge);
    }
    main.appendChild(text);

    // Time information
    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.appendChild(makeTimeBox("ADDED ON", task.createdAt));
    if (task.dueAt) {
      meta.appendChild(makeTimeBox("DUE DATE", task.dueAt, "due-item"));
    }
    if (task.completed && task.completedAt) {
      meta.appendChild(makeTimeBox("COMPLETED ON", task.completedAt, "completed-item"));
    }
    main.appendChild(meta);

    // Actions
    actions.append(
      task.completed
        ? makeButton("↩ Undo", "toggle", "undo-btn")
        : makeButton("✓ Complete", "toggle", "complete-btn"),
      makeButton("Edit", "edit", "edit-btn"),
      makeButton("Delete", "delete", "delete-btn")
    );
  }

  li.append(main, actions);
  return li;
}

function render() {
  pendingList.innerHTML = "";
  completedList.innerHTML = "";

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  pending.forEach((t) => pendingList.appendChild(createTaskItem(t)));
  completed.forEach((t) => completedList.appendChild(createTaskItem(t)));

  pendingCount.textContent = `${pending.length} pending`;
  completedCount.textContent = `${completed.length} completed`;

  pendingEmpty.hidden = pending.length > 0;
  completedEmpty.hidden = completed.length > 0;
}

// ----- Alarm banner, sound and title -----
function renderAlarms() {
  ringingIds = ringingIds.filter((id) => tasks.some((t) => t.id === id && !t.completed));

  alarmBanner.innerHTML = "";
  ringingIds.forEach((id) => {
    const task = tasks.find((t) => t.id === id);
    const item = document.createElement("div");
    item.className = "alarm-item";
    item.dataset.id = id;

    const label = document.createElement("div");
    label.className = "alarm-text";
    label.textContent = `⏰ ${task.text}`;

    const acts = document.createElement("div");
    acts.className = "alarm-actions";
    acts.append(
      makeButton("Snooze 5 min", "snooze", "undo-btn"),
      makeButton("Done", "done", "complete-btn"),
      makeButton("Dismiss", "dismiss", "cancel-btn")
    );

    item.append(label, acts);
    alarmBanner.appendChild(item);
  });
  alarmBanner.hidden = ringingIds.length === 0;

  updateAlarmSound();
}

function unlockAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  } catch {}
}

function beep(offset) {
  const t = audioCtx.currentTime + offset;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.3);
}

function playAlarmPattern() {
  if (!settings.sound || !audioCtx) return;
  [0, 0.35, 0.7].forEach(beep);
}

function updateAlarmSound() {
  const shouldRing = ringingIds.length > 0 && settings.sound;
  if (shouldRing && !alarmTimer) {
    playAlarmPattern();
    alarmTimer = setInterval(playAlarmPattern, 2500);
  } else if (!shouldRing && alarmTimer) {
    clearInterval(alarmTimer);
    alarmTimer = null;
  }
  document.title = ringingIds.length > 0 ? "⏰ Task due! - To-Do App" : originalTitle;
}

// ----- Notifications -----
function showNotification(task) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const n = new Notification("⏰ Task reminder", { body: task.text });
    n.onclick = () => { window.focus(); n.close(); };
  } catch {}
}

function updateNotifyStatus() {
  if (!("Notification" in window)) {
    notifyStatus.textContent = "Browser notifications not supported (in-app alarm still works)";
    enableBtn.textContent = "🔔 Test alarm";
    return;
  }
  const p = Notification.permission;
  if (p === "granted") {
    notifyStatus.textContent = "Notifications on";
    enableBtn.textContent = "🔔 Test reminder";
  } else if (p === "denied") {
    notifyStatus.textContent = "Notifications blocked in browser settings (in-app alarm still works)";
    enableBtn.textContent = "🔔 Test alarm";
  } else {
    notifyStatus.textContent = "Notifications off";
    enableBtn.textContent = "🔔 Enable reminders";
  }
}

// ----- Reminder checker (runs every second) -----
function checkReminders() {
  const now = Date.now();
  let changed = false;

  tasks.forEach((t) => {
    if (!t.completed && t.dueAt && !t.notified && t.dueAt <= now) {
      t.notified = true;
      changed = true;
      if (!ringingIds.includes(t.id)) ringingIds.push(t.id);
      showNotification(t);
    }
  });

  if (changed) {
    saveTasks();
    renderAlarms();
    if (editingId === null) render(); // don't wipe an edit in progress
  }
}

// ----- Task actions -----
function addTask(text, dueAt) {
  tasks.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    completed: false,
    createdAt: Date.now(),
    completedAt: null,
    dueAt,
    notified: false,
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  task.completedAt = task.completed ? Date.now() : null;
  saveTasks();
  render();
  renderAlarms();
}

function saveEdit(id, li) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const textEl = li.querySelector(".edit-input");
  const dueEl = li.querySelector(".edit-due");
  const newText = textEl.value.trim();

  if (!newText) {
    textEl.classList.add("invalid");
    return;
  }

  if (dueEl) {
    const newDue = dueEl.value ? new Date(dueEl.value).getTime() : null;
    const sameDue =
      (newDue === null && task.dueAt === null) ||
      (newDue !== null && task.dueAt !== null &&
        Math.floor(newDue / 60000) === Math.floor(task.dueAt / 60000));

    if (!sameDue) {
      if (newDue !== null && newDue <= Date.now()) {
        dueEl.classList.add("invalid");
        return;
      }
      task.dueAt = newDue;
      task.notified = false;
      ringingIds = ringingIds.filter((x) => x !== id);
    }
  }

  task.text = newText;
  editingId = null;
  saveTasks();
  render();
  renderAlarms();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  if (editingId === id) editingId = null;
  saveTasks();
  render();
  renderAlarms();
}

function snoozeTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.dueAt = Date.now() + SNOOZE_MS;
  task.notified = false;
  ringingIds = ringingIds.filter((x) => x !== id);
  saveTasks();
  if (editingId === null) render();
  renderAlarms();
}

function dismissAlarm(id) {
  ringingIds = ringingIds.filter((x) => x !== id);
  renderAlarms();
}

// ----- Event listeners -----
form.addEventListener("submit", (e) => {
  e.preventDefault();
  unlockAudio();

  const text = input.value.trim();
  if (!text) {
    showFormError("Please type a task first.");
    return;
  }

  const dueAt = dueInput.value ? new Date(dueInput.value).getTime() : null;
  if (dueAt !== null && dueAt <= Date.now()) {
    showFormError("Pick a reminder time in the future.");
    return;
  }

  formError.hidden = true;
  addTask(text, dueAt);
  input.value = "";
  dueInput.value = "";
  input.focus();
});

input.addEventListener("input", () => { formError.hidden = true; });
dueInput.addEventListener("input", () => { formError.hidden = true; });

function handleListClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const li = btn.closest(".task");
  const id = li.dataset.id;

  switch (btn.dataset.action) {
    case "toggle": toggleTask(id); break;
    case "edit":   editingId = id; render(); break;
    case "delete": deleteTask(id); break;
    case "cancel": editingId = null; render(); break;
    case "save":   saveEdit(id, li); break;
  }
}

pendingList.addEventListener("click", handleListClick);
completedList.addEventListener("click", handleListClick);

alarmBanner.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.closest(".alarm-item").dataset.id;

  switch (btn.dataset.action) {
    case "snooze":  snoozeTask(id);   break;
    case "dismiss": dismissAlarm(id); break;
    case "done":    toggleTask(id);   break;
  }
});

enableBtn.addEventListener("click", async () => {
  unlockAudio();
  if ("Notification" in window && Notification.permission === "default") {
    try { await Notification.requestPermission(); } catch {}
    updateNotifyStatus();
    return;
  }
  // Otherwise: send a test reminder
  showNotification({ text: "This is a test reminder." });
  playAlarmPattern();
});

soundToggle.addEventListener("change", () => {
  settings.sound = soundToggle.checked;
  saveSettings();
  updateAlarmSound();
});

document.addEventListener("click", unlockAudio);
document.addEventListener("keydown", unlockAudio);

// ----- Start -----
soundToggle.checked = settings.sound;
updateNotifyStatus();
render();
renderAlarms();
checkReminders();
setInterval(checkReminders, 1000);