// DOM要素の取得
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const statsText = document.getElementById('stats-text');

// 状態管理
let todos = [];
let currentFilter = 'all';
let editingId = null;

// 初期化
init();

function init() {
    loadFromLocalStorage();
    renderTodos();
    updateStats();

    // イベントリスナーの設定
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });
}

// ローカルストレージから読み込み
function loadFromLocalStorage() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// ローカルストレージに保存
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// タスクの追加
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false
    };

    todos.push(todo);
    todoInput.value = '';

    saveToLocalStorage();
    renderTodos();
    updateStats();
}

// タスクの削除
function deleteTodo(id) {
    if (confirm('このタスクを削除しますか？')) {
        todos = todos.filter(todo => todo.id !== id);
        saveToLocalStorage();
        renderTodos();
        updateStats();
    }
}

// タスクの完了/未完了の切り替え
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveToLocalStorage();
        renderTodos();
        updateStats();
    }
}

// タスクの編集開始
function startEdit(id) {
    editingId = id;
    renderTodos();
}

// タスクの編集保存
function saveEdit(id, newText) {
    const text = newText.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = text;
        editingId = null;
        saveToLocalStorage();
        renderTodos();
    }
}

// タスクの編集キャンセル
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// タスクのフィルタリング
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// タスクの表示
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    todoList.innerHTML = '';

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

        // 編集中かどうかで表示を切り替え
        if (editingId === todo.id) {
            li.innerHTML = `
                <input type="text" class="todo-input-edit" value="${todo.text}" id="edit-input-${todo.id}">
                <div class="todo-actions">
                    <button class="save-btn" onclick="saveEdit(${todo.id}, document.getElementById('edit-input-${todo.id}').value)">保存</button>
                    <button class="cancel-btn" onclick="cancelEdit()">キャンセル</button>
                </div>
            `;

            // フォーカスを当てる
            setTimeout(() => {
                const input = document.getElementById(`edit-input-${todo.id}`);
                if (input) {
                    input.focus();
                    input.select();

                    // Enterキーで保存
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            saveEdit(todo.id, input.value);
                        }
                    });

                    // Escキーでキャンセル
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Escape') {
                            cancelEdit();
                        }
                    });
                }
            }, 0);
        } else {
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="startEdit(${todo.id})">編集</button>
                    <button class="delete-btn" onclick="deleteTodo(${todo.id})">削除</button>
                </div>
            `;
        }

        todoList.appendChild(li);
    });
}

// 統計情報の更新
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;

    statsText.textContent = `タスク: ${total}件 (未完了: ${active}件, 完了: ${completed}件)`;
}

// HTMLエスケープ（XSS対策）
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
