/*// 1. select
const form = document.getElementById('task-form')
const list = document.getElementById('task-list')
const title = document.getElementById('title')
const checkbox = document.createElement("input");

const API = "/api/tasks";

loadTasks();

// 2. listen
form.addEventListener("submit", (event) => {
    event.preventDefault();          // no page reload
    console.log("submitted!");
});

// 3. create & 4. render
const li = document.createElement("li");
li.textContent = "Learn JavaScript";
list.appendChild(li);

function renderTasks(tasks) {
    list.innerHTML = "";                  // clear old items
    for (const task of tasks) {
        const li = document.createElement('li');
        li.textContent = task.title;
        if (task.isCompleted) li.classList.add("done");
        list.appendChild(li);
    }
}

renderTasks([{ id: 1, title: "Install VS 2026", isCompleted: true }]);

// Promise chain
fetch("/api/tasks")
    .then(response => response.json())
    .then(tasks => console.log(tasks));

// async / await — same thing, easier to read

async function loadTasks() {
    const response = await fetch('https://localhost:7245/api/tasks', { method: 'Get' });
    const tasks = await response.json();
    debugger;
    renderTasks(tasks);
}

//lab2
document.addEventListener("DOMContentLoaded", loadTasks);
async function addTask(title) {
    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })     // priority → "Medium"
    });
    await loadTasks();                      // refresh the UI
}
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await addTask(title.value);
    form.reset();
});
//lab4

async function updateTask(task) {
    await fetch(`${API}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: task.title,
            isCompleted: !task.isCompleted,   // toggle
            priority: task.priority
        })
    });
    await loadTasks();
}

// inside renderTasks — one checkbox per task
checkbox.addEventListener("change", () => updateTask(task));

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    await loadTasks();                    // refresh the UI
}

// inside renderTasks — one button per task
const del = document.createElement("button");
del.textContent = "Delete";
del.addEventListener("click", () => deleteTask(task.id));
li.appendChild(del);
//checkBoxes
checkbox.type = "checkbox";
checkbox.checked = task.isCompleted;
checkbox.addEventListener("change",
    () => updateTask(task));
li.prepend(checkbox);

*/

const form = document.getElementById("task-form");
const list = document.getElementById("task-list");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const message = document.getElementById("message");

const API = "/api/tasks";

document.addEventListener("DOMContentLoaded", loadTasks);

form.addEventListener("submit", async (event) => {
    event.preventDefault();                 // no page reload
    const added = await addTask(titleInput.value, descriptionInput.value);
    if (added) form.reset();                // keep the text if it failed
});

function showMessage(text) {
    message.textContent = text;
}

// One place for every API call: checks response.ok and catches network errors
async function callApi(url, options) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const details = await response.text();
            showMessage(details || `API error: ${response.status}`);
            return null;
        }
        showMessage("");
        return response;
    } catch (error) {
        console.error(error);
        showMessage("Could not reach the server. Is the API running?");
        return null;
    }
}

async function loadTasks() {
    const response = await callApi(API);
    if (response) renderTasks(await response.json());
}

function renderTasks(tasks) {
    list.innerHTML = "";                    // clear old items

    for (const task of tasks) {
        const li = document.createElement("li");
        li.textContent = task.title;
        if (task.isCompleted) li.classList.add("done");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.isCompleted;
        checkbox.addEventListener("change", () => updateTask(task));
        li.prepend(checkbox);

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.addEventListener("click", () => deleteTask(task.id));
        li.appendChild(del);

        if (task.description) {
            const desc = document.createElement("p");
            desc.textContent = task.description;
            li.appendChild(desc);
        }

        list.appendChild(li);
    }
}

async function addTask(title, description) {
    const response = await callApi(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description })  // priority → "Medium"
    });
    if (!response) return false;
    await loadTasks();
    return true;
}

async function updateTask(task) {
    const response = await callApi(`${API}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: task.title,
            description: task.description,
            isCompleted: !task.isCompleted, // toggle
            priority: task.priority
        })
    });
    if (response) await loadTasks();
}

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    const response = await callApi(`${API}/${id}`, { method: "DELETE" });
    if (response) await loadTasks();
}