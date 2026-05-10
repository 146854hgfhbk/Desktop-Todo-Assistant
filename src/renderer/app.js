const listElement = document.querySelector('#todoList');
const emptyState = document.querySelector('#emptyState');
const form = document.querySelector('#todoForm');
const input = document.querySelector('#todoInput');
const hideButton = document.querySelector('#hideButton');
const quitButton = document.querySelector('#quitButton');

let todos = [];
let isSaving = false;

function showError(message) {
  window.alert(message);
}

function setSaving(value) {
  isSaving = value;
  form.querySelector('button').disabled = value;
}

async function refreshTodos() {
  todos = await window.todoApi.listTodos();
  renderTodos();
}

function renderTodos() {
  listElement.textContent = '';
  emptyState.classList.toggle('hidden', todos.length > 0);

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = `todo-item${todo.done ? ' done' : ''}`;
    item.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.className = 'todo-check';
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.setAttribute('aria-label', `完成：${todo.text}`);

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.title = '删除';
    deleteButton.textContent = '×';

    checkbox.addEventListener('change', async () => {
      try {
        await window.todoApi.toggleTodo(todo.id, checkbox.checked);
      } catch (error) {
        checkbox.checked = todo.done;
        showError('保存完成状态失败，请稍后再试。');
      } finally {
        try {
          await refreshTodos();
        } catch (error) {
          showError('刷新待办失败，请稍后再试。');
        }
      }
    });

    deleteButton.addEventListener('click', async () => {
      try {
        await window.todoApi.deleteTodo(todo.id);
      } catch (error) {
        showError('删除待办失败，请稍后再试。');
      } finally {
        try {
          await refreshTodos();
        } catch (error) {
          showError('刷新待办失败，请稍后再试。');
        }
        input.focus();
      }
    });

    item.append(checkbox, text, deleteButton);
    listElement.append(item);
  }
}

async function loadTodos() {
  try {
    await refreshTodos();
  } catch (error) {
    todos = [];
    showError('读取待办失败，已先显示空列表。');
  }

  input.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (isSaving) {
    return;
  }

  const text = input.value.trim();

  if (!text) {
    input.focus();
    return;
  }

  setSaving(true);

  try {
    const todo = await window.todoApi.addTodo(text);
    todos = [todo, ...todos];
    input.value = '';
  } catch (error) {
    showError('保存待办失败，请稍后再试。');
  } finally {
    setSaving(false);
    try {
      await refreshTodos();
    } catch (error) {
      showError('刷新待办失败，请稍后再试。');
    }
    input.focus();
  }
});

hideButton.addEventListener('click', () => {
  window.todoApi.hideWindow();
});

quitButton.addEventListener('click', () => {
  window.todoApi.quitApp();
});

loadTodos();
