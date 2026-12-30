const API_URL = "/api/tasks";
const AUTH_URL = "/api/auth";
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const statusMessage = document.getElementById("statusMessage");
const filterButtons = document.querySelectorAll(".filter");
const profileButton = document.getElementById("profileButton");
const profileMenu = document.getElementById("profileMenu");
const authOverlay = document.getElementById("authOverlay");
const authForm = document.getElementById("authForm");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authMessage = document.getElementById("authMessage");

let tasks = [];
let currentFilter = "all";
let currentUser = null;
let authMode = "login";

document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});

function showMessage(message, isError = true) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#c04444" : "#27845d";
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

function updateProfile() {
  document.getElementById("profileName").textContent = currentUser ? `Hi, ${currentUser.name}` : "Welcome";
  document.getElementById("openAuth").hidden = !!currentUser;
  document.getElementById("logoutButton").hidden = !currentUser;
  profileButton.textContent = currentUser ? "Profile ▾" : "Profile";
}

async function checkSession() {
  try {
    const data = await request(`${AUTH_URL}/me`);
    currentUser = data.user;
    updateProfile();
    if (currentUser) await loadTasks();
    else { tasks = []; renderTasks(); showMessage("Sign in or create an account to start adding tasks.", false); }
  } catch (error) { showMessage("Could not connect to the server."); }
}

async function loadTasks() {
  if (!currentUser) return;
  try { tasks = await request(API_URL); renderTasks(); showMessage("", false); }
  catch (error) { showMessage(error.message); }
}

function renderTasks() {
  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = tasks.length - completed;
  document.getElementById("listCount").textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  const visibleTasks = tasks.filter(task => currentFilter === "pending" ? !task.completed : currentFilter === "completed" ? task.completed : true);
  taskList.replaceChildren();
  emptyState.hidden = visibleTasks.length !== 0;
  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " done" : ""}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.className = "task-check"; checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} as completed`);
    checkbox.addEventListener("change", () => updateTask(task._id, { completed: checkbox.checked }));
    const title = document.createElement("span"); title.className = "task-title"; title.textContent = task.title;
    const priority = document.createElement("select"); priority.className = "task-priority"; priority.setAttribute("aria-label", "Change task priority");
    ["Low", "Medium", "High"].forEach(value => { const option = document.createElement("option"); option.value = value; option.textContent = `${value} priority`; priority.append(option); });
    priority.value = task.priority || "Medium";
    priority.addEventListener("change", () => updateTask(task._id, { priority: priority.value }));
    const actions = document.createElement("div"); actions.className = "task-actions";
    const editButton = document.createElement("button"); editButton.type = "button"; editButton.textContent = "Edit"; editButton.addEventListener("click", () => editTask(task));
    const deleteButton = document.createElement("button"); deleteButton.type = "button"; deleteButton.textContent = "Delete"; deleteButton.className = "delete"; deleteButton.addEventListener("click", () => deleteTask(task._id));
    actions.append(editButton, deleteButton);
    item.append(checkbox, title, priority, actions);
    taskList.append(item);
  });
}

taskForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) { openAuth(); return; }
  const title = taskInput.value.trim();
  if (!title) return;
  try {
    await request(API_URL, { method: "POST", body: JSON.stringify({ title, priority: priorityInput.value }) });
    taskInput.value = ""; priorityInput.value = "Medium";
    showMessage("Task added successfully.", false); await loadTasks();
  } catch (error) { showMessage(error.message); }
});

async function updateTask(id, updates) {
  try { await request(`${API_URL}/${id}`, { method: "PUT", body: JSON.stringify(updates) }); await loadTasks(); }
  catch (error) { showMessage(error.message); }
}
async function editTask(task) {
  const updatedTitle = prompt("Edit your task:", task.title);
  if (updatedTitle === null) return;
  if (!updatedTitle.trim()) { showMessage("Task title cannot be empty."); return; }
  await updateTask(task._id, { title: updatedTitle.trim() });
}
async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;
  try { await request(`${API_URL}/${id}`, { method: "DELETE" }); showMessage("Task deleted successfully.", false); await loadTasks(); }
  catch (error) { showMessage(error.message); }
}

function openAuth() {
  profileMenu.hidden = true; authOverlay.hidden = false; authMessage.textContent = "";
  authForm.reset(); setAuthMode("login");
}
function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  document.getElementById("authTitle").textContent = signup ? "Create your account" : "Welcome back";
  document.getElementById("authSubtitle").textContent = signup ? "Sign up to keep your tasks private." : "Sign in to manage your tasks.";
  authName.hidden = !signup; authName.required = signup;
  authPassword.autocomplete = signup ? "new-password" : "current-password";
  document.getElementById("authSubmit").textContent = signup ? "Create Account" : "Sign In";
  document.getElementById("authToggle").textContent = signup ? "Already have an account? Sign in" : "New here? Create an account";
}

profileButton.addEventListener("click", () => { profileMenu.hidden = !profileMenu.hidden; });
document.getElementById("openAuth").addEventListener("click", openAuth);
document.getElementById("closeAuth").addEventListener("click", () => { authOverlay.hidden = true; });
authOverlay.addEventListener("click", event => { if (event.target === authOverlay) authOverlay.hidden = true; });
document.getElementById("authToggle").addEventListener("click", () => setAuthMode(authMode === "login" ? "signup" : "login"));
authForm.addEventListener("submit", async event => {
  event.preventDefault(); authMessage.textContent = "";
  const body = { email: authEmail.value, password: authPassword.value };
  if (authMode === "signup") body.name = authName.value;
  try {
    const data = await request(`${AUTH_URL}/${authMode}`, { method: "POST", body: JSON.stringify(body) });
    currentUser = data.user; updateProfile(); authOverlay.hidden = true; tasks = []; await loadTasks();
    showMessage(authMode === "signup" ? "Account created successfully." : "Signed in successfully.", false);
  } catch (error) { authMessage.textContent = error.message; authMessage.style.color = "#f87171"; }
});
document.getElementById("logoutButton").addEventListener("click", async () => {
  try { await request(`${AUTH_URL}/logout`, { method: "POST" }); currentUser = null; tasks = []; updateProfile(); profileMenu.hidden = true; renderTasks(); showMessage("You have signed out.", false); }
  catch (error) { showMessage(error.message); }
});
filterButtons.forEach(button => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  filterButtons.forEach(item => item.classList.toggle("active", item === button));
  renderTasks();
}));
checkSession();
