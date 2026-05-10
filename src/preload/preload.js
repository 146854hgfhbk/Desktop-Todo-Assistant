const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('todoApi', {
  listTodos: () => ipcRenderer.invoke('todos:list'),
  addTodo: (text) => ipcRenderer.invoke('todos:add', text),
  toggleTodo: (id, done) => ipcRenderer.invoke('todos:toggle', id, done),
  deleteTodo: (id) => ipcRenderer.invoke('todos:delete', id),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  quitApp: () => ipcRenderer.invoke('app:quit')
});
