// 获取DOM元素
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const prioritySelect = document.getElementById('prioritySelect');

// 从本地存储加载待办事项
let todos = JSON.parse(localStorage.getItem('todos')) || [];

// 初始化：渲染待办列表
function init() {
    normalizeTodos();
    renderTodos();
    updateCount();
}

function createId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `todo_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizeTodos() {
    // 兼容旧数据（没有id的情况）
    let changed = false;
    todos = (Array.isArray(todos) ? todos : []).map((t) => {
        if (!t || typeof t !== 'object') return null;
        const todo = {
            id: typeof t.id === 'string' ? t.id : createId(),
            text: typeof t.text === 'string' ? t.text : '',
            completed: Boolean(t.completed),
            createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
            priority: normalizePriority(t.priority)
        };
        if (todo.text.trim() === '') return null;
        if (t.id !== todo.id || t.text !== todo.text || t.completed !== todo.completed || t.priority !== todo.priority) changed = true;
        return todo;
    }).filter(Boolean);

    if (changed) saveTodos();
}

function normalizePriority(p) {
    const allowed = ['normal', 'high', 'urgent'];
    return allowed.includes(p) ? p : 'normal';
}

// 渲染待办列表
function renderTodos() {
    todoList.innerHTML = '';
    
    if (todos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>还没有待办事项</p>
                <p style="font-size: 14px; margin-top: 8px;">添加一个任务开始吧</p>
            </div>
        `;
        return;
    }
    
    todos.forEach((todo) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.todoId = todo.id;
        
        li.innerHTML = `
            <div class="todo-content">
                <button class="todo-checkbox ${todo.completed ? 'checked' : ''}" type="button" aria-label="标记完成"></button>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <span class="priority-pill priority-${todo.priority}">${priorityLabel(todo.priority)}</span>
            </div>
            <button class="delete-btn" type="button" title="删除" aria-label="删除">×</button>
        `;
        
        todoList.appendChild(li);
    });
}

// 添加待办事项
function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        // 添加一个简单的提示动画
        todoInput.style.borderColor = '#ff3b30';
        setTimeout(() => {
            todoInput.style.borderColor = '#e5e5e7';
        }, 500);
        return;
    }
    
    todos.push({
        id: createId(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString(),
        priority: normalizePriority(prioritySelect.value)
    });
    
    saveTodos();
    todoInput.value = '';
    prioritySelect.value = 'normal';
    renderTodos();
    updateCount();
    
    // 聚焦输入框
    todoInput.focus();
}

// 切换待办事项完成状态
function toggleTodoById(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    todos[idx].completed = !todos[idx].completed;
    saveTodos();
    renderTodos();
    updateCount();
}

// 删除待办事项
function deleteTodoById(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    todos.splice(idx, 1);
    saveTodos();
    renderTodos();
    updateCount();
}

function clearCompleted() {
    const before = todos.length;
    todos = todos.filter(t => !t.completed);
    if (todos.length === before) return;
    saveTodos();
    renderTodos();
    updateCount();
}

// 保存到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 更新任务计数
function updateCount() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const remaining = total - completed;
    
    if (total === 0) {
        todoCount.textContent = '0 个任务';
    } else if (completed === total) {
        todoCount.textContent = `全部完成 (${total} 个任务)`;
    } else {
        todoCount.textContent = `${remaining} 个待办，${completed} 个已完成`;
    }

    clearCompletedBtn.disabled = completed === 0;
}

// HTML转义函数，防止XSS攻击
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function priorityLabel(priority) {
    switch (priority) {
        case 'urgent':
            return '紧急';
        case 'high':
            return '重要';
        default:
            return '普通';
    }
}

// 事件监听
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

todoList.addEventListener('click', (e) => {
    const checkbox = e.target.closest('.todo-checkbox');
    const delBtn = e.target.closest('.delete-btn');
    if (!checkbox && !delBtn) return;

    const item = e.target.closest('.todo-item');
    if (!item) return;
    const id = item.dataset.todoId;
    if (!id) return;

    if (checkbox) toggleTodoById(id);
    if (delBtn) deleteTodoById(id);
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// 页面加载时初始化
init();

