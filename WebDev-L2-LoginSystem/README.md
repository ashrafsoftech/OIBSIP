# Login Authentication System

A client-side authentication system built with HTML, CSS and vanilla JavaScript for the
Oasis Infobyte Internship Program (Web Development & Designing, Level 2, Task 4).

## Features
- **Registration** with name, email and password
- **Password rules:** at least 8 characters and at least 1 number, with a live checklist
- **Duplicate check:** registering with an existing email shows an error
- **Login** with email and password
- **Safe error message:** a wrong email or password always shows "Incorrect email or password",
  so it never reveals which one was wrong
- **Protected dashboard:** visiting it without logging in redirects to the login page
- **Logout** clears the session and redirects to the login page
- **No plain-text passwords:** passwords are hashed with SHA-256 and a unique random salt
- **Form validation** on both pages (no empty submissions, email format check, matching passwords)
- Show/Hide password toggle

## Tech Stack
HTML5, CSS3, JavaScript (vanilla), Web Crypto API, `localStorage` and `sessionStorage`
(approach A from the task card: front-end only)

## How It Works
1. **Register:** the form runs a series of checks. If they all pass, a random salt is generated,
   the salt plus password is hashed with SHA-256, and only the name, email, salt and hash are
   saved in `localStorage`.
2. **Login:** the typed password is hashed with the user's saved salt and compared with the
   saved hash. If they match, a session is saved in `sessionStorage`.
3. **Dashboard:** a `guard()` function checks for a session. Without one, the user is sent to
   the login page. The content stays hidden until the check passes.
4. **Logout:** the session is removed and the user is redirected to the login page.

## Project Structure
| File | Purpose |
|---|---|
| `index.html` | Login page |
| `register.html` | Registration page |
| `dashboard.html` | Protected page |
| `style.css` | Styling |
| `auth.js` | Shared helpers: users, hashing, validation, session |
| `register.js`, `login.js`, `dashboard.js` | Page logic |

## How to Run
Run it with a local server such as VS Code's **Live Server** and open `index.html`.
The hashing uses the Web Crypto API, which needs a secure context (`localhost` counts).

## Security Note
This is a learning project. Data lives in the browser, so anyone with developer tools can
read or change it. A real system verifies passwords on a server with a database and a
slow hashing algorithm such as bcrypt. The hashing here demonstrates the principle of
never storing plain-text passwords.

## Screenshots
**Register**

![Register](register.png)

**Login**

![Login](login.png)

**Dashboard**

![Dashboard](dashboard.png)

## Author
Ashraf Ariyibi