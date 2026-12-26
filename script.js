const { ipcRenderer } = require('electron');

// ========== CONTROLES DA JANELA (MINIMIZAR E FECHAR) ==========
function minimizeApp() {
  ipcRenderer.send('minimize-window');
}

function closeApp() {
  ipcRenderer.send('close-window');
}

// ========== NAVEGAÇÃO ENTRE ABAS ==========
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

  if (tab === 'tasks') {
    document.getElementById('tabBtnTasks').classList.add('active');
    document.getElementById('view-tasks').classList.add('active');
    document.getElementById('footerRightText').textContent = 'TO-DO LIST';
  } else if (tab === 'pomodoro') {
    document.getElementById('tabBtnPomodoro').classList.add('active');
    document.getElementById('view-pomodoro').classList.add('active');
    document.getElementById('footerRightText').textContent = 'FOCUS SESSION';
  } else {
    document.getElementById('tabBtnNotes').classList.add('active');
    document.getElementById('view-notes').classList.add('active');
    document.getElementById('footerRightText').textContent = 'NOTEBOOKS';
  }
}

// ========== TASKS ==========
const taskList = document.getElementById('taskList');
const taskInput = document.getElementById('taskInput');
const STORAGE_KEY = 'mneyfesting_tasks';
const emptyState = document.getElementById('emptyState');

function updateEmptyState() {
  const hasTasks = taskList.querySelectorAll('.task-item').length > 0;
  emptyState.style.display = hasTasks ? 'none' : 'block';
}

function saveTasks() {
  const tasks = [];
  taskList.querySelectorAll('.task-item').forEach(li => {
    const span = li.querySelector('span');
    const input = li.querySelector('.task-edit-input');
    const checkbox = li.querySelector('.task-checkbox');
    const text = input ? input.value.trim() : span.textContent;
    if (text) {
      tasks.push({ text, done: checkbox.checked });
    }
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const tasks = JSON.parse(saved);
    tasks.forEach(t => renderTask(t.text, t.done));
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  updateEmptyState();
}

const ICON_EDIT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const ICON_CHECK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

function startInlineEdit(span, leftDiv, editBtn) {
  if (leftDiv.querySelector('.task-edit-input')) return;

  const currentText = span.textContent;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = currentText;
  input.spellcheck = false;

  leftDiv.replaceChild(input, span);
  input.focus();
  input.select();

  // Transforma o botão de editar em botão de confirmar (✓)
  editBtn.innerHTML = ICON_CHECK;
  editBtn.title = 'Save changes';
  editBtn.classList.add('saving');

  let finished = false;

  const finish = (shouldSave) => {
    if (finished) return;
    finished = true;
    const newText = input.value.trim();
    if (shouldSave && newText) span.textContent = newText;
    leftDiv.replaceChild(span, input);

    editBtn.innerHTML = ICON_EDIT;
    editBtn.title = 'Edit task';
    editBtn.classList.remove('saving');

    if (shouldSave) saveTasks();
  };

  // Clique direto no botão ✓ salva antes do blur disparar
  editBtn.onmousedown = (e) => {
    e.preventDefault();
    finish(true);
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });

  input.addEventListener('blur', () => finish(true));
}

function renderTask(text, done = false) {
  const li = document.createElement('li');
  li.className = 'task-item' + (done ? ' done' : '');

  const leftDiv = document.createElement('div');
  leftDiv.className = 'task-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = done;
  checkbox.addEventListener('change', () => {
    li.classList.toggle('done', checkbox.checked);
    saveTasks();
  });

  const span = document.createElement('span');
  span.textContent = text;

  leftDiv.appendChild(checkbox);
  leftDiv.appendChild(span);

  // Container com canetinha + lixeira
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'edit-task-btn';
  editBtn.title = 'Edit task';
  editBtn.innerHTML = ICON_EDIT;
  editBtn.addEventListener('click', () => startInlineEdit(span, leftDiv, editBtn));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-task-btn';
  deleteBtn.title = 'Delete task';
  deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;
  deleteBtn.addEventListener('click', () => {
    li.remove();
    saveTasks();
    updateEmptyState();
  });

  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(leftDiv);
  li.appendChild(actionsDiv);
  taskList.appendChild(li);
}

function openNewTaskView() {
  taskInput.value = '';
  document.getElementById('view-tasks').classList.remove('active');
  document.getElementById('view-new-task').classList.add('active');
  taskInput.focus();
}

function closeNewTaskView() {
  document.getElementById('view-new-task').classList.remove('active');
  document.getElementById('view-tasks').classList.add('active');
  taskInput.value = '';
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  renderTask(text, false);
  saveTasks();
  updateEmptyState();
  closeNewTaskView();
}

taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

// Carrega as tarefas salvas ao abrir o app
loadTasks();

// ========== POMODORO ==========
const ICON_PAUSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
const ICON_PLAY = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const FOCUS_SECONDS = 25 * 60;
let selectedBreakMin = 5;
let timeLeft = FOCUS_SECONDS;
let mode = 'idle'; // 'idle' | 'focus' | 'break'
let isPaused = false;
let timerInterval = null;

const timerDisplay = document.getElementById('timerDisplay');
const pomoStatusText = document.getElementById('pomoStatusText');
const pomoIdleControls = document.getElementById('pomoIdleControls');
const pomoActiveControls = document.getElementById('pomoActiveControls');
const pomoPauseBtn = document.getElementById('pomoPauseBtn');
const pomoActionBtn = document.getElementById('pomoActionBtn');
const pomoMessageBox = document.getElementById('pomoMessageBox');
const pomoSubHint = document.getElementById('pomoSubHint');

function updateTimerDisplay() {
  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');
  timerDisplay.textContent = `${mins}:${secs}`;
}

function selectBreak(minutes) {
  selectedBreakMin = minutes;
  document.getElementById('opt5').classList.toggle('active', minutes === 5);
  document.getElementById('opt10').classList.toggle('active', minutes === 10);
}

function startFocus() {
  mode = 'focus';
  isPaused = false;
  timeLeft = FOCUS_SECONDS;
  updateTimerDisplay();

  pomoStatusText.textContent = 'FOCUS IN PROGRESS';
  pomoIdleControls.classList.add('hidden');
  pomoActiveControls.classList.remove('hidden');
  pomoPauseBtn.innerHTML = ICON_PAUSE;
  pomoPauseBtn.title = 'Pause';
  pomoActionBtn.title = 'End focus';
  pomoMessageBox.textContent = 'The break starts after the focus period.';
  pomoSubHint.textContent = 'Keep the focus until the end of the cycle.';

  startCountdown();
}

function startBreak() {
  mode = 'break';
  isPaused = false;
  timeLeft = selectedBreakMin * 60;
  updateTimerDisplay();

  pomoStatusText.textContent = 'BREAK IN PROGRESS';
  pomoPauseBtn.innerHTML = ICON_PAUSE;
  pomoPauseBtn.title = 'Pause';
  pomoActionBtn.title = 'Return to focus';
  pomoMessageBox.textContent = 'Breathe and rest for a moment.';
  pomoSubHint.textContent = `Enjoy your ${selectedBreakMin}-minute break.`;

  startCountdown();
}

function togglePause() {
  if (mode === 'idle') return;

  if (isPaused) {
    isPaused = false;
    pomoPauseBtn.innerHTML = ICON_PAUSE;
    pomoPauseBtn.title = 'Pause';
    pomoStatusText.textContent = mode === 'focus' ? 'FOCUS IN PROGRESS' : 'BREAK IN PROGRESS';
    startCountdown();
  } else {
    isPaused = true;
    clearInterval(timerInterval);
    pomoPauseBtn.innerHTML = ICON_PLAY;
    pomoPauseBtn.title = 'Play';
    pomoStatusText.textContent = 'PAUSED';
  }
}

function startCountdown() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();

      if (mode === 'focus' && timeLeft <= 1) {
        pomoStatusText.textContent = 'FOCUS ENDED';
        pomoSubHint.textContent = 'The chosen break will start shortly.';
      }
    } else {
      clearInterval(timerInterval);
      if (mode === 'focus') {
        startBreak();
      } else {
        resetPomodoro();
      }
    }
  }, 1000);
}

function toggleFocusOrBreak() {
  if (mode === 'focus') {
    startBreak();
  } else if (mode === 'break') {
    startFocus();
  }
}

function resetPomodoro() {
  clearInterval(timerInterval);
  mode = 'idle';
  isPaused = false;
  timeLeft = FOCUS_SECONDS;
  updateTimerDisplay();

  pomoStatusText.textContent = 'FOCUS IN PROGRESS';
  pomoIdleControls.classList.remove('hidden');
  pomoActiveControls.classList.add('hidden');
}

// ========== NOTAS ==========
const notesList = document.getElementById('notesList');
const notesEmptyState = document.getElementById('notesEmptyState');
const noteViewTitle = document.getElementById('noteViewTitle');
const noteTitleInput = document.getElementById('noteTitleInput');
const noteContentInput = document.getElementById('noteContentInput');
const NOTES_STORAGE_KEY = 'mneyfesting_notes';

let notes = [];
let editingNoteId = null;

function saveNotesToStorage() {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

function loadNotes() {
  const saved = localStorage.getItem(NOTES_STORAGE_KEY);
  if (saved) {
    try {
      notes = JSON.parse(saved);
    } catch {
      notes = [];
    }
  }
  renderNotes();
}

function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').trim();
}

function renderNotes() {
  notesList.innerHTML = '';
  notesEmptyState.style.display = notes.length > 0 ? 'none' : 'block';

  notes.forEach(note => {
    const item = document.createElement('div');
    item.className = 'note-item';

    const info = document.createElement('div');
    info.className = 'note-info';
    info.onclick = () => openEditNoteView(note.id);

    const title = document.createElement('div');
    title.className = 'note-item-title';
    title.textContent = note.title || 'No title';

    const preview = document.createElement('div');
    preview.className = 'note-item-preview';
    preview.textContent = stripHtml(note.content) || 'No notes yet...';

    info.appendChild(title);
    info.appendChild(preview);

    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'note-action-btn edit';
    editBtn.title = 'Edit note';
    editBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
    editBtn.onclick = () => openEditNoteView(note.id);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'note-action-btn delete';
    deleteBtn.title = 'Delete note';
    deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;
    deleteBtn.onclick = () => {
      notes = notes.filter(n => n.id !== note.id);
      saveNotesToStorage();
      renderNotes();
    };

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(info);
    item.appendChild(actions);
    notesList.appendChild(item);
  });
}

function openNewNoteView() {
  editingNoteId = null;
  noteViewTitle.textContent = 'New note';
  noteTitleInput.value = '';
  noteContentInput.innerHTML = '';

  document.getElementById('view-notes').classList.remove('active');
  document.getElementById('view-new-note').classList.add('active');
  noteTitleInput.focus();
}

function openEditNoteView(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;

  editingNoteId = id;
  noteViewTitle.textContent = 'Edit note';
  noteTitleInput.value = note.title;
  noteContentInput.innerHTML = note.content;

  document.getElementById('view-notes').classList.remove('active');
  document.getElementById('view-new-note').classList.add('active');
  noteContentInput.focus();
}

function closeNoteView() {
  document.getElementById('view-new-note').classList.remove('active');
  document.getElementById('view-notes').classList.add('active');
  editingNoteId = null;
}

function formatNote(event, command) {
  event.preventDefault(); // Mantém a seleção de texto ativa no editor
  noteContentInput.focus();
  document.execCommand(command, false, null);
}

function saveNote() {
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.innerHTML.trim();
  if (!title && !stripHtml(content)) return;

  if (editingNoteId) {
    const note = notes.find(n => n.id === editingNoteId);
    if (note) {
      note.title = title || 'No title';
      note.content = content;
    }
  } else {
    notes.unshift({
      id: Date.now(),
      title: title || 'No title',
      content
    });
  }

  saveNotesToStorage();
  renderNotes();
  closeNoteView();
}

loadNotes();

function startApp() {
  const startScreen = document.getElementById('startScreen');
  if (startScreen) {
    startScreen.classList.add('hidden');
  }
}