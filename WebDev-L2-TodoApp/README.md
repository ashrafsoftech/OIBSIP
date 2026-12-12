# To-Do Web App

A to-do list app with reminders, built with HTML, CSS and vanilla JavaScript for the
Oasis Infobyte Internship Program (Web Development & Designing, Level 2, Task 3).

## Features
- Add tasks with an input field and an "Add Task" button
- New tasks appear immediately in the **Pending Tasks** list
- Mark tasks complete, and they move to the **Completed Tasks** list (with an Undo option)
- Edit tasks inline (Enter to save, Esc to cancel)
- Delete tasks from either list
- Live counters: "X pending" and "Y completed"
- Friendly empty-state messages when a list has no tasks
- Timestamps: when each task was added and completed
- Tasks persist across page refreshes using `localStorage`

### Extra features
- Optional reminder time for each task
- Browser notifications when a task is due
- Alarm sound with an on/off toggle
- In-page alert banner with Snooze (5 min), Done and Dismiss
- Overdue tasks are highlighted
- Responsive layout for desktop and mobile

## Tech Stack
HTML5, CSS3, JavaScript (vanilla)

## How to Run
Open `index.html` in any browser. For browser notifications, run it through a local
server (for example VS Code's Live Server) because notifications don't work on `file://` pages.

## Notes
- Reminders fire while the page is open in a browser tab.
- Browsers only allow sound after the first click on the page, so click "Enable reminders" once.
- User input is inserted with `textContent`, so task text is never run as HTML.

## Screenshot
![To-Do App](screenshot.png)

## Author
Ashraf Ariyibi