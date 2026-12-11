// ----- DOM references -----
const screen = document.getElementById("screen");
const historyEl = document.getElementById("history");

// ----- Calculator state -----
let current = "0";            // number being typed (as a string)
let previous = null;          // stored left-hand number
let operator = null;          // "+", "-", "×", "÷", "^"
let waitingForOperand = false; // true right after pressing an operator
let justEvaluated = false;     // true right after pressing = or a function
let hasError = false;
let lastExpression = "";       // shown in history after pressing =

const MAX_DIGITS = 15;

// ----- Helpers -----
function formatNumber(n) {
  // Round off floating-point noise like 0.1 + 0.2
  return Number(n.toPrecision(12)).toString();
}

function symbolFor(op) {
  return op === "-" ? "−" : op;
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "×": return a * b;
    case "÷": return b === 0 ? null : a / b; // null = division by zero
    case "^": return Math.pow(a, b);
    default:  return b;
  }
}

function updateDisplay() {
  screen.classList.remove("error");
  screen.textContent = current;

  if (operator !== null) {
    historyEl.textContent = `${formatNumber(previous)} ${symbolFor(operator)}`;
  } else {
    historyEl.textContent = lastExpression;
  }
}

function showError(message) {
  hasError = true;
  current = "0";
  previous = null;
  operator = null;
  waitingForOperand = false;
  justEvaluated = false;
  lastExpression = "";
  screen.textContent = message;
  screen.classList.add("error");
  historyEl.textContent = "";
}

// ----- Actions -----
function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  waitingForOperand = false;
  justEvaluated = false;
  hasError = false;
  lastExpression = "";
  updateDisplay();
}

function inputNumber(digit) {
  if (hasError) clearAll();
  lastExpression = "";

  if (waitingForOperand) {
    current = digit;
    waitingForOperand = false;
  } else if (justEvaluated) {
    current = digit;
    justEvaluated = false;
  } else if (current === "0") {
    current = digit;
  } else if (current.replace(/[-.]/g, "").length < MAX_DIGITS) {
    current += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (hasError) clearAll();
  lastExpression = "";

  if (waitingForOperand || justEvaluated) {
    current = "0.";
    waitingForOperand = false;
    justEvaluated = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function chooseOperator(op) {
  if (hasError) return;
  lastExpression = "";

  // Chaining: 5 + 3 then × evaluates 5 + 3 first
  if (operator !== null && !waitingForOperand) {
    const result = calculate(previous, parseFloat(current), operator);
    if (result === null) {
      showError("Cannot divide by 0");
      return;
    }
    current = formatNumber(result);
    previous = result;
  } else if (operator === null) {
    previous = parseFloat(current);
  }

  operator = op;
  waitingForOperand = true;
  justEvaluated = false;
  updateDisplay();
}

function evaluate() {
  if (hasError || operator === null) return;

  const right = parseFloat(current);
  const result = calculate(previous, right, operator);

  if (result === null) {
    showError("Cannot divide by 0");
    return;
  }

  lastExpression = `${formatNumber(previous)} ${symbolFor(operator)} ${formatNumber(right)} =`;
  current = formatNumber(result);
  previous = null;
  operator = null;
  waitingForOperand = false;
  justEvaluated = true;
  updateDisplay();
}

function backspace() {
  if (hasError) { clearAll(); return; }
  if (waitingForOperand || justEvaluated) return;

  current = current.slice(0, -1);
  if (current === "" || current === "-") current = "0";
  updateDisplay();
}

// ----- Scientific functions (√, x², ±) -----
function applyFunction(fn) {
  if (hasError) clearAll();
  const x = parseFloat(current);
  let result, label;

  switch (fn) {
    case "sqrt":
      if (x < 0) { showError("Invalid input"); return; }
      result = Math.sqrt(x);
      label = `√(${formatNumber(x)}) =`;
      break;
    case "square":
      result = x * x;
      label = `sqr(${formatNumber(x)}) =`;
      break;
    case "negate":
      if (waitingForOperand || current === "0") return;
      current = current.startsWith("-") ? current.slice(1) : "-" + current;
      updateDisplay();
      return;
    default:
      return;
  }

  current = formatNumber(result);
  lastExpression = label;
  waitingForOperand = false;
  justEvaluated = true;
  updateDisplay();
}

// ----- Event listeners (one per button, no inline onclick) -----
document.querySelectorAll("[data-number]").forEach((btn) => {
  btn.addEventListener("click", () => inputNumber(btn.dataset.number));
});

document.querySelectorAll("[data-operator]").forEach((btn) => {
  btn.addEventListener("click", () => chooseOperator(btn.dataset.operator));
});

document.querySelectorAll("[data-func]").forEach((btn) => {
  btn.addEventListener("click", () => applyFunction(btn.dataset.func));
});

document.querySelectorAll("[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    switch (btn.dataset.action) {
      case "clear":     clearAll();     break;
      case "backspace": backspace();    break;
      case "decimal":   inputDecimal(); break;
      case "equals":    evaluate();     break;
    }
  });
});


document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") inputNumber(e.key);
  else if (e.key === ".") inputDecimal();
  else if (e.key === "+") chooseOperator("+");
  else if (e.key === "-") chooseOperator("-");
  else if (e.key === "*") chooseOperator("×");
  else if (e.key === "/") { e.preventDefault(); chooseOperator("÷"); }
  else if (e.key === "^") chooseOperator("^");
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); evaluate(); }
  else if (e.key === "Backspace") backspace();
  else if (e.key === "Escape") clearAll();
});

updateDisplay();