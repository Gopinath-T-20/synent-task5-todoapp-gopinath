console.log("JS loaded:", document.getElementById("task-form"), document.getElementById("task-input"), document.getElementById("task-list"));

const STORAGE_KEY = "synent-todo-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const counter = document.getElementById("counter");
const emptyMsg = document.getElementById("empty");
const clearBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

/* ---------- Storage ---------- */
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error("Could not save tasks:", err);
  }
}

/* ---------- Actions ---------- */
function addTask(text) {
  tasks.unshift({ id: Date.now(), text, completed: false });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.completed = !task.completed;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  render();
}

/* ---------- Rendering ---------- */
function visibleTasks() {
  if (currentFilter === "active") return tasks.filter((t) => !t.completed);
  if (currentFilter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

function createTaskItem(task) {
  const li = document.createElement("li");
  li.className = "task" + (task.completed ? " done" : "");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", "Mark as completed: " + task.text);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = task.text;

  const del = document.createElement("button");
  del.className = "delete-btn";
  del.type = "button";
  del.innerHTML = "&times;";
  del.setAttribute("aria-label", "Delete task: " + task.text);
  del.addEventListener("click", () => deleteTask(task.id));

  li.append(checkbox, span, del);
  return li;
}

function render() {
  list.innerHTML = "";
  const items = visibleTasks();
  items.forEach((task) => list.appendChild(createTaskItem(task)));

  const left = tasks.filter((t) => !t.completed).length;
  counter.textContent = left + (left === 1 ? " task left" : " tasks left");

  if (items.length === 0) {
    emptyMsg.hidden = false;
    if (tasks.length === 0) emptyMsg.textContent = "No tasks yet. Add your first one above.";
    else if (currentFilter === "active") emptyMsg.textContent = "Nothing active. All tasks are done.";
    else emptyMsg.textContent = "No completed tasks yet.";
  } else {
    emptyMsg.hidden = true;
  }

  clearBtn.hidden = !tasks.some((t) => t.completed);
}

/* ---------- Events ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
  input.focus();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });
});

clearBtn.addEventListener("click", clearCompleted);

render();