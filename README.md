# Desktop Todo Assistant

A lightweight Electron desktop todo assistant for Windows. It opens as a small floating window, lets you quickly add todos, mark them as done, delete them, and keeps your data saved locally.

## Features

- Small floating desktop window
- Add todos with the input box or `Enter`
- Mark todos as completed
- Delete todos when finished
- Local JSON persistence
- Tray menu for show, hide, and quit
- Double-click launcher for Windows

## Preview

The app runs as a compact desktop assistant instead of a full-screen task manager. It is designed for quick personal notes and simple daily todos.

## Requirements

- Windows
- Node.js
- npm

## Install

Clone the repository, then install dependencies:

```powershell
npm install
```

## Run During Development

```powershell
npm start
```

## Start Without PowerShell

After dependencies are installed, double-click:

```text
launch-todo-assistant.vbs
```

This launcher starts the local Electron executable directly, so you do not need to open PowerShell every time.

## Test

```powershell
npm test
```

The tests cover:

- Todo storage
- Invalid data recovery
- Add, complete, and delete persistence
- Default bottom-right window positioning
- Restoring saved window bounds inside the screen

## Project Structure

```text
.
├── launch-todo-assistant.vbs
├── package.json
├── src
│   ├── main
│   │   └── main.js
│   ├── preload
│   │   └── preload.js
│   ├── renderer
│   │   ├── app.js
│   │   ├── index.html
│   │   └── styles.css
│   └── shared
│       ├── todoStore.js
│       └── windowBounds.js
└── tests
    ├── todoStore.test.js
    └── windowBounds.test.js
```

## Data Storage

Todos are stored locally in Electron's user data directory as `todos.json`. No cloud service, login, or network sync is used.

## Notes

This project is currently a local desktop utility. It is not packaged as a standalone installer yet. For a single portable `.exe`, add an Electron packaging tool such as `electron-builder`.
