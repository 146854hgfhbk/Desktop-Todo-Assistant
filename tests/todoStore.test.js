const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { createTodoStore, normalizeTodos } = require('../src/shared/todoStore');

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'desktop-todo-store-'));
  return path.join(dir, 'todos.json');
}

test('normalizeTodos keeps valid todo fields and drops malformed records', () => {
  const normalized = normalizeTodos([
    { id: '1', text: 'Buy milk', createdAt: '2026-05-10T10:00:00.000Z', done: false },
    { id: '', text: 'Missing id', createdAt: '2026-05-10T10:00:00.000Z', done: false },
    { id: '2', text: '   ', createdAt: '2026-05-10T10:00:00.000Z', done: false },
    { id: '3', text: 'Read', createdAt: 'bad-date', done: true }
  ]);

  assert.deepEqual(normalized, [
    { id: '1', text: 'Buy milk', createdAt: '2026-05-10T10:00:00.000Z', done: false }
  ]);
});

test('addTodo trims text, stores newest first, and persists to disk', () => {
  const filePath = tempFile();
  const store = createTodoStore(filePath);

  const first = store.addTodo('  first item  ');
  const second = store.addTodo('second item');
  const diskTodos = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  assert.equal(first.text, 'first item');
  assert.deepEqual(store.getTodos().map((todo) => todo.id), [second.id, first.id]);
  assert.deepEqual(diskTodos.map((todo) => todo.text), ['second item', 'first item']);
});

test('addTodo rejects blank input', () => {
  const store = createTodoStore(tempFile());

  assert.throws(() => store.addTodo('   '), /Todo text cannot be empty/);
});

test('toggleTodo updates the completion state and persists it', () => {
  const filePath = tempFile();
  const store = createTodoStore(filePath);
  const todo = store.addTodo('Finish draft');

  const updated = store.toggleTodo(todo.id, true);
  const diskTodos = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  assert.equal(updated.done, true);
  assert.equal(diskTodos[0].done, true);
});

test('deleteTodo removes a todo from memory and disk', () => {
  const filePath = tempFile();
  const store = createTodoStore(filePath);
  const todo = store.addTodo('Remove me');

  const removed = store.deleteTodo(todo.id);
  const diskTodos = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  assert.equal(removed, true);
  assert.deepEqual(store.getTodos(), []);
  assert.deepEqual(diskTodos, []);
});

test('invalid JSON starts with an empty list instead of crashing', () => {
  const filePath = tempFile();
  fs.writeFileSync(filePath, '{not valid json', 'utf8');

  const store = createTodoStore(filePath);

  assert.deepEqual(store.getTodos(), []);
});
