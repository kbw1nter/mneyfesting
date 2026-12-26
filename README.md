# Mneyfesting

A minimal, frameless desktop widget built with Electron for macOS. Designed with a deep-purple glassmorphism aesthetic, subtle animal-print background, and persistent local storage.

![Mneyfest view](screenshots/start.jpg)

---

## Preview

| Tasks | Pomodoro | Notes |
| :---: | :---: | :---: |
| ![Tasks view](screenshots/tasks.jpg) | ![Pomodoro view](screenshots/pomodoro.jpg) | ![Notes view](screenshots/notes.jpg) |

---

## Features

- **Tasks**
  - Create, complete, edit inline (with save confirmation), and delete tasks.
  - Dynamic card height that adapts to the number of items.
  - Empty-state prompt when no tasks are listed.
  - Automatic persistence via `localStorage`.

- **Pomodoro Timer**
  - 25-minute focus sessions with selectable 5- or 10-minute breaks.
  - Minimalist SVG controls for pause/resume, stop/switch cycle, and reset.
  - Fixed-height layout to prevent UI shifting between states.
  - Automatic transition from focus to break.

- **Notes**
  - Create, edit, and delete notes with a clean preview list.
  - Built-in rich-text formatting toolbar (bold, italic, underline, strikethrough, and bullet lists).
  - Scrollable editor area designed to fit inside the fixed widget window.
  - Automatic persistence via `localStorage`.

- **Window Design**
  - Fixed 390x390px frameless, always-on-top window.
  - Custom macOS-style minimize and close controls.
  - Browser-style tab navigation with draggable top bar.

---

## Tech Stack

- **Electron**
- **HTML5 / CSS3**
- **Vanilla JavaScript**
- **localStorage** for data persistence

---

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/kbw1nter/mneyfesting.git
   cd mneyfesting
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the application:
   ```bash
   npm start
   ```

---

## Project Structure

```text
mneyfesting/
├── screenshots/
│   ├── tasks.png
│   ├── pomodoro.png
│   └── notes.png
├── fundo.jpg
├── icon.png
├── index.html
├── main.js
├── package.json
├── script.js
├── style.css
└── README.md
```

---
