# Calculator

A browser-based calculator built with HTML, CSS and vanilla JavaScript for the
Oasis Infobyte Internship Program (Web Development & Designing, Level 2, Task 1).

## Features
- Digits 0-9 and decimal point
- Addition, subtraction, multiplication and division
- Operator chaining (e.g. 5 + 3 × 2 evaluates left to right)
- Clear (C) and Backspace buttons
- Division-by-zero shows an error message instead of crashing
- Keyboard support
- Responsive layout using CSS Grid

### Scientific extras
- Square root (√), with an "Invalid input" message for negative numbers
- Square (x²)
- Power (xʸ), e.g. 2 xʸ 8 = 256
- Sign toggle (±)

## Tech Stack
HTML5, CSS3 (Grid), JavaScript (no `eval()`, no inline `onclick`)

## How It Works
The calculator keeps its state in JavaScript variables (current input, stored
operand, selected operator) and uses event listeners on every button. Calculations
run through a `calculate()` function with a `switch` statement, so no `eval()` is used.

## How to Run
Open `index.html` in any browser.

## Keyboard Shortcuts
| Key | Action |
|-----|--------|
| 0-9, `.` | Enter numbers |
| `+` `-` `*` `/` `^` | Operators |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last digit |
| `Esc` | Clear |

## Screenshot
![Calculator](screenshot.png)

## Author
Ashraf Ariyibi