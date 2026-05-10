const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function isValidDateString(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isTodoRecord(record) {
  return record && typeof record === 'object' && !Array.isArray(record);
}

function normalizeTodo(record) {
  if (!isTodoRecord(record)) {
    return null;
  }

  const id = typeof record.id === 'string' ? record.id.trim() : '';
  const text = typeof record.text === 'string' ? record.text.trim() : '';
  const createdAt = record.createdAt;
  const done = typeof record.done === 'boolean' ? record.done : null;

  if (!id || !text || !isValidDateString(createdAt) || done === null) {
    return null;
  }

  return { id, text, createdAt, done };
}

function normalizeTodos(todos) {
  if (!Array.isArray(todos)) {
    return [];
  }

  return todos
    .map(normalizeTodo)
    .filter(Boolean);
}

function ensureDirectory(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readTodos(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return normalizeTodos(parsed);
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return [];
    }
    return [];
  }
}

function writeTodos(filePath, todos) {
  ensureDirectory(filePath);
  fs.writeFileSync(filePath, JSON.stringify(todos, null, 2), 'utf8');
}

function createTodoStore(filePath) {
  let todos = readTodos(filePath);

  function persist() {
    writeTodos(filePath, todos);
  }

  function getTodos() {
    return todos.map((todo) => ({ ...todo }));
  }

  function addTodo(text) {
    const trimmedText = typeof text === 'string' ? text.trim() : '';
    if (!trimmedText) {
      throw new Error('Todo text cannot be empty');
    }

    const todo = {
      id: crypto.randomUUID(),
      text: trimmedText,
      createdAt: new Date().toISOString(),
      done: false
    };

    todos = [todo, ...todos];
    persist();
    return { ...todo };
  }

  function toggleTodo(id, done) {
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      return null;
    }

    const nextDone = Boolean(done);
    todos = todos.map((todo, currentIndex) => (
      currentIndex === index ? { ...todo, done: nextDone } : todo
    ));
    persist();
    return { ...todos[index] };
  }

  function deleteTodo(id) {
    const nextTodos = todos.filter((todo) => todo.id !== id);
    const removed = nextTodos.length !== todos.length;
    if (removed) {
      todos = nextTodos;
      persist();
    }
    return removed;
  }

  return {
    getTodos,
    addTodo,
    toggleTodo,
    deleteTodo
  };
}

module.exports = {
  createTodoStore,
  normalizeTodos
};
