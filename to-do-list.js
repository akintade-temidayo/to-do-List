const myName = "Akintade Temidayo"
document.getElementById('userName').innerText = myName

// storing to local storage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; 

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks))
}

document.getElementById('todayDate').innerText = new Date().toLocaleDateString('en-GB', {
    day: 'numeric', month: 'numeric', year: 'numeric',
    hour: 'numeric', minute: 'numeric'
});

// update the counter
function updateCounter() {
    const active = tasks.filter(t => !t.done).length;
    const done   = tasks.filter(t => t.done).length;
    const total  = tasks.length;

    const activeEl = document.getElementById('activeCount');
    const doneEl   = document.getElementById('doneCount');
    const totalEl  = document.getElementById('totalCount');

    activeEl.textContent = active;
    doneEl.textContent = done;
    totalEl.textContent = total;

    [activeEl, doneEl, totalEl].forEach(el => {
        el.classList.remove('pop')
        void el.offsetWidth
        el.classList.add('pop')
    });
}

function giveTasks() {
    const list = document.getElementById('taskList')
    const emptyState = document.getElementById('emptyState')

    let filtered;
    if (currentFilter === 'active') filtered = tasks.filter(t => !t.done);
    else if (currentFilter === 'done') filtered = tasks.filter(t => t.done);
    else filtered = tasks;

    const existingCards = list.querySelectorAll('.task-card');
    existingCards.forEach(card => card.remove());

    if (filtered.length === 0) {
        emptyState.classList.add('visible');
    } else {
        emptyState.classList.remove('visible');
    }

    filtered.forEach(task => {
        const card = document.createElement('div');

        card.className = `task-card ${task.done ? 'task-done' : ''} bg-[#f8f1ed] border ${task.done ? 'border-[#bfd9bf]' : 'border-[#bfd9bf]'} px-4 py-3 flex items-center gap-3`;
        card.dataset.id = task.id

        card.innerHTML = `
            <button
                onclick="toggleDone(${task.id})"
                class="w-6 h-6 flex-shrink-0 rounded-full border-2 
                ${task.done ? 'bg-[#5ea15e] border-[#5ea15e]' : 'border-[#06c3c6] hover:bg-[#cefdfd]'}
                transition-all duration-500 flex items-center justify-center">
                ${task.done ? '<i class="fa-solid fa-check text-white" style="font-size:10px;"></i>' : ''}
            </button>

            <span class="task-text flex-1 text-sm ${task.done ? 'line-through text-[#915c3b]/60' : 'text-[#24170f]'} leading-snug">
                ${task.text}
            </span>

            <button onclick="editTask(${task.id})"
                class="${task.done ? 'hidden' : ''} text-[#c48f6e] hover:text-[#da5825] hover:bg-[#f8ded3] transition-colors duration-200 text-xs px-2 py-1 rounded-lg"
                title="Edit task">
                <i class="fa-solid fa-pen-to-square"></i>
            </button>

            <button onclick="deleteTask(${task.id})"
                class="text-[#c48f6e] hover:text-[#d0472f] hover:bg-[#f6dad5] transition-colors duration-200 text-xs px-2 py-1 rounded-lg"
                title="Delete task">
                <i class="fa-solid fa-trash-can"></i>
            </button>`

        list.appendChild(card); 
    })

    updateCounter();
}

function addTask(){
    const input = document.getElementById('taskInput')
    const text = input.value.trim();

    if (text === '') {
        input.style.borderColor = '#d0472f';
        input.style.borderWidth = "3px"
        setTimeout(() => input.style.borderColor = '', 1000)
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        done: false
    }
    tasks.push(newTask);
    saveTasks();
    giveTasks();
    input.value = '';
    input.focus();
}

function toggleDone(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.done = !task.done;
        saveTasks();
        giveTasks();
    }
}

function deleteTask(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    if (card) {
        card.classList.add('task-removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            giveTasks();
        }, 300)
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const card = document.querySelector(`[data-id="${id}"]`);
    const textSpan = card.querySelector('.task-text');

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = task.text;
    editInput.className = 'edit-input flex-1 text-sm';

    textSpan.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveEdit(id, editInput.value);
    });
    editInput.addEventListener('blur', () => {
        saveEdit(id, editInput.value);
    });
}

function saveEdit(id, newText) {
    const trimmed = newText.trim();
    if (trimmed === '') return;

    const task = tasks.find(t => t.id === id);
    if (task) {
        task.text = trimmed;
        saveTasks();
        giveTasks();
    }
}

function filterTasks(filter) {
    currentFilter = filter;

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    event.target.classList.add('active');
    giveTasks();
}

function clearDone() {
    tasks = tasks.filter(t => !t.done);
    saveTasks();
    giveTasks();
}

document.getElementById('taskInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') addTask();
});

giveTasks();