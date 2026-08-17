/* =========================================
   FLOWTASK
   Advanced JavaScript To-Do Application
   ========================================= */


/* ================= STATE ================= */

let tasks = JSON.parse(
    localStorage.getItem("flowtask_tasks")
) || [];

let currentFilter = "all";
let editingTaskId = null;


/* ================= DOM ================= */

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");

const allCount = document.getElementById("allCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const charCount = document.getElementById("charCount");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const clearCompleted =
    document.getElementById("clearCompleted");

const editModal =
    document.getElementById("editModal");

const editInput =
    document.getElementById("editInput");

const saveEdit =
    document.getElementById("saveEdit");

const cancelEdit =
    document.getElementById("cancelEdit");

const closeModal =
    document.getElementById("closeModal");


/* ================= INITIALIZE ================= */

document.addEventListener("DOMContentLoaded", () => {

    updateDate();

    renderTasks();

});


/* ================= DATE ================= */

function updateDate() {

    const now = new Date();

    const day =
        now.toLocaleDateString(
            "en-US",
            { weekday: "long" }
        );

    const date =
        now.toLocaleDateString(
            "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    document.getElementById("currentDay")
        .textContent = day;

    document.getElementById("currentDate")
        .textContent = date;
}


/* ================= SAVE ================= */

function saveTasks() {

    localStorage.setItem(
        "flowtask_tasks",
        JSON.stringify(tasks)
    );

}


/* ================= ADD TASK ================= */

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const text =
        taskInput.value.trim();

    if (!text) {

        showToast(
            "Please enter a task",
            "!"
        );

        taskInput.focus();

        return;
    }


    const newTask = {

        id: Date.now(),

        title: text,

        completed: false,

        createdAt:
            new Date().toISOString()

    };


    tasks.unshift(newTask);

    saveTasks();

    taskInput.value = "";

    charCount.textContent = "0/120";

    currentFilter = "all";

    updateFilterButtons();

    renderTasks();

    showToast(
        "Task added successfully"
    );

});


/* ================= CHARACTER COUNT ================= */

taskInput.addEventListener("input", () => {

    charCount.textContent =
        `${taskInput.value.length}/120`;

});


/* ================= RENDER ================= */

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks =
        getFilteredTasks();


    emptyState.style.display =
        filteredTasks.length === 0
            ? "block"
            : "none";


    filteredTasks.forEach(task => {

        const element =
            createTaskElement(task);

        taskList.appendChild(element);

    });


    updateStats();

}


/* ================= FILTER ================= */

function getFilteredTasks() {

    if (currentFilter === "active") {

        return tasks.filter(
            task => !task.completed
        );

    }


    if (currentFilter === "completed") {

        return tasks.filter(
            task => task.completed
        );

    }


    return tasks;

}


/* ================= CREATE TASK ELEMENT ================= */

function createTaskElement(task) {

    const article =
        document.createElement("article");

    article.className =
        `task ${task.completed ? "completed" : ""}`;

    article.dataset.id = task.id;


    const createdDate =
        new Date(task.createdAt);

    const time =
        createdDate.toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    article.innerHTML = `

        <button
            class="check"
            data-action="complete"
            aria-label="Complete task">
        </button>


        <div class="task-content">

            <div class="task-title">
                ${escapeHTML(task.title)}
            </div>

            <div class="task-time">
                Added at ${time}
            </div>

        </div>


        <div class="task-actions">

            <button
                class="action-btn"
                data-action="edit"
                title="Edit">
                ✎
            </button>

            <button
                class="action-btn delete"
                data-action="delete"
                title="Delete">
                ×
            </button>

        </div>

    `;


    return article;
}


/* ================= EVENT DELEGATION ================= */

taskList.addEventListener("click", (event) => {

    const button =
        event.target.closest("[data-action]");

    if (!button) return;


    const taskElement =
        button.closest(".task");

    const taskId =
        Number(taskElement.dataset.id);

    const action =
        button.dataset.action;


    if (action === "complete") {

        toggleTask(taskId);

    }


    if (action === "edit") {

        openEditModal(taskId);

    }


    if (action === "delete") {

        deleteTask(taskId, taskElement);

    }

});


/* ================= COMPLETE ================= */

function toggleTask(id) {

    const task =
        tasks.find(task => task.id === id);

    if (!task) return;


    task.completed =
        !task.completed;


    saveTasks();

    renderTasks();


    showToast(
        task.completed
            ? "Task completed 🎉"
            : "Task marked active"
    );

}


/* ================= DELETE ================= */

function deleteTask(id, element) {

    element.classList.add("removing");


    setTimeout(() => {

        tasks =
            tasks.filter(
                task => task.id !== id
            );

        saveTasks();

        renderTasks();

        showToast(
            "Task deleted",
            "×"
        );

    }, 280);

}


/* ================= EDIT MODAL ================= */

function openEditModal(id) {

    const task =
        tasks.find(task => task.id === id);

    if (!task) return;


    editingTaskId = id;

    editInput.value =
        task.title;

    editModal.classList.add("show");

    setTimeout(() => {

        editInput.focus();

        editInput.select();

    }, 150);

}


function closeEditModal() {

    editModal.classList.remove("show");

    editingTaskId = null;

}


saveEdit.addEventListener("click", () => {

    if (editingTaskId === null)
        return;


    const value =
        editInput.value.trim();


    if (!value) {

        showToast(
            "Task cannot be empty",
            "!"
        );

        return;
    }


    const task =
        tasks.find(
            task => task.id === editingTaskId
        );


    if (task) {

        task.title = value;

        saveTasks();

        renderTasks();

        showToast(
            "Task updated successfully"
        );

    }


    closeEditModal();

});


cancelEdit.addEventListener(
    "click",
    closeEditModal
);

closeModal.addEventListener(
    "click",
    closeEditModal
);


/* ================= KEYBOARD ================= */

editInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        saveEdit.click();

    }

    if (event.key === "Escape") {

        closeEditModal();

    }

});


editModal.addEventListener("click", event => {

    if (event.target === editModal) {

        closeEditModal();

    }

});


/* ================= FILTER BUTTONS ================= */

document.querySelectorAll(".filter")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentFilter =
                button.dataset.filter;

            updateFilterButtons();

            renderTasks();

        });

    });


function updateFilterButtons() {

    document
        .querySelectorAll(".filter")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === currentFilter
            );

        });

}


/* ================= CLEAR COMPLETED ================= */

clearCompleted.addEventListener("click", () => {

    const completed =
        tasks.filter(
            task => task.completed
        );


    if (completed.length === 0) {

        showToast(
            "No completed tasks"
        );

        return;
    }


    tasks =
        tasks.filter(
            task => !task.completed
        );


    saveTasks();

    renderTasks();

    showToast(
        "Completed tasks cleared"
    );

});


/* ================= STATS ================= */

function updateStats() {

    const total =
        tasks.length;

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    const active =
        total - completed;


    totalTasks.textContent =
        total;

    activeTasks.textContent =
        active;

    completedTasks.textContent =
        completed;


    allCount.textContent =
        total;

    activeCount.textContent =
        active;

    completedCount.textContent =
        completed;


    const progress =
        total === 0
            ? 0
            : Math.round(
                (completed / total) * 100
            );


    progressText.textContent =
        `${progress}%`;

    progressBar.style.width =
        `${progress}%`;

}


/* ================= TOAST ================= */

let toastTimer;

function showToast(
    message,
    icon = "✓"
) {

    toastMessage.textContent =
        message;

    document.getElementById(
        "toastIcon"
    ).textContent = icon;


    toast.classList.add("show");


    clearTimeout(toastTimer);


    toastTimer =
        setTimeout(() => {

            toast.classList.remove("show");

        }, 2500);

}


/* ================= SECURITY ================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;

}