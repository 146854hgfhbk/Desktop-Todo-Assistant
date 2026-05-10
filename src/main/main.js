const fs = require('node:fs');
const path = require('node:path');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  ipcMain,
  nativeImage,
  screen
} = require('electron');

const { createTodoStore } = require('../shared/todoStore');
const { getDefaultWindowBounds, keepBoundsInsideWorkArea } = require('../shared/windowBounds');

const WINDOW_WIDTH = 340;
const WINDOW_HEIGHT = 460;
const WINDOW_MARGIN = 16;

let mainWindow = null;
let tray = null;
let todoStore = null;
let isQuitting = false;

function getDataPaths() {
  const userData = app.getPath('userData');
  return {
    todos: path.join(userData, 'todos.json'),
    windowState: path.join(userData, 'window-state.json')
  };
}

function readWindowState(filePath) {
  try {
    const value = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    if (
      Number.isFinite(value.x)
      && Number.isFinite(value.y)
      && Number.isFinite(value.width)
      && Number.isFinite(value.height)
    ) {
      return value;
    }
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) {
      console.error('Failed to read window state:', error);
    }
  }

  return null;
}

function saveWindowState(filePath, bounds) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(bounds, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to save window state:', error);
  }
}

function resolveInitialBounds(windowStatePath) {
  const workArea = screen.getPrimaryDisplay().workArea;
  const saved = readWindowState(windowStatePath);

  if (saved) {
    return keepBoundsInsideWorkArea(saved, workArea, WINDOW_MARGIN);
  }

  return getDefaultWindowBounds(workArea, WINDOW_WIDTH, WINDOW_HEIGHT, WINDOW_MARGIN);
}

function createTrayIcon() {
  return nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAANklEQVR4AWP4z8Dwn4ECwESJ5lEDRgYGBgYkaWBg+M+AB6AGiIYQDRGqJkJNgGgYGBgA0iYHBLKfYgAAAABJRU5ErkJggg=='
  );
}

function showWindow() {
  if (!mainWindow) {
    return;
  }

  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('桌面待办助手');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示待办助手', click: showWindow },
    { label: '隐藏', click: () => mainWindow && mainWindow.hide() },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]));
  tray.on('click', showWindow);
}

function createMainWindow() {
  const paths = getDataPaths();
  const bounds = resolveInitialBounds(paths.windowState);

  mainWindow = new BrowserWindow({
    ...bounds,
    minWidth: 300,
    minHeight: 360,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('moved', () => {
    saveWindowState(paths.windowState, mainWindow.getBounds());
  });
}

function registerIpcHandlers() {
  ipcMain.handle('todos:list', () => todoStore.getTodos());

  ipcMain.handle('todos:add', (_event, text) => {
    return todoStore.addTodo(text);
  });

  ipcMain.handle('todos:toggle', (_event, id, done) => {
    return todoStore.toggleTodo(id, done);
  });

  ipcMain.handle('todos:delete', (_event, id) => {
    return todoStore.deleteTodo(id);
  });

  ipcMain.handle('window:hide', () => {
    if (mainWindow) {
      mainWindow.hide();
    }
  });

  ipcMain.handle('app:quit', () => {
    isQuitting = true;
    app.quit();
  });
}

app.whenReady().then(() => {
  const paths = getDataPaths();
  todoStore = createTodoStore(paths.todos);
  registerIpcHandlers();
  createMainWindow();
  createTray();
});

app.on('window-all-closed', (event) => {
  if (!isQuitting) {
    event.preventDefault();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});
