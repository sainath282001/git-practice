"use strict";

const STORAGE_KEY = "agile-sprint-board-tasks";
const STATUSES = ["backlog", "in-progress", "done"];
const STATUS_LABELS = {
  backlog: "Backlog",
  "in-progress": "In Progress",
  done: "Done",
};

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const seedTasks = [
  {
    id: createId(),
    title: "Plan sprint goals",
    description: "Define the sprint objective and agree on the top stories.",
    points: 2,
    priority: "High",
    assignee: "Product Owner",
    status: "backlog",
  },
  {
    id: createId(),
    title: "Build login page",
    description: "Create the responsive login view and validation states.",
    points: 5,
    priority: "Medium",
    assignee: "Frontend Dev",
    status: "in-progress",
  },
  {
    id: createId(),
    title: "Write acceptance criteria",
    description: "Document completion rules for each major story in the sprint.",
    points: 3,
    priority: "Low",
    assignee: "Scrum Master",
    status: "done",
  },
];

const form = document.querySelector("#task-form");
const resetButton = document.querySelector("#reset-board");
const template = document.querySelector("#task-card-template");
const columns = {
  backlog: document.querySelector("#backlog-list"),
  "in-progress": document.querySelector("#in-progress-list"),
  done: document.querySelector("#done-list"),
};

const counts = {
  backlog: document.querySelector("#count-backlog"),
  "in-progress": document.querySelector("#count-in-progress"),
  done: document.querySelector("#count-done"),
};

const stats = {
  total: document.querySelector("#stat-total"),
  done: document.querySelector("#stat-done"),
  progress: document.querySelector("#stat-progress"),
};

let tasks = loadTasks();

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);
  if (!savedTasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedTasks));
    return [...seedTasks];
  }

  try {
    const parsed = JSON.parse(savedTasks);
    return Array.isArray(parsed) ? parsed : [...seedTasks];
  } catch (error) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedTasks));
    return [...seedTasks];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderBoard() {
  STATUSES.forEach((status) => {
    columns[status].replaceChildren();
    const statusTasks = tasks.filter((task) => task.status === status);
    counts[status].textContent = String(statusTasks.length);

    if (statusTasks.length === 0) {
      const emptyState = document.createElement("div");
      emptyState.className = "empty-state";
      emptyState.textContent = "No stories here yet.";
      columns[status].appendChild(emptyState);
      return;
    }

    statusTasks.forEach((task) => {
      columns[status].appendChild(buildTaskCard(task));
    });
  });

  const completedStories = tasks.filter((task) => task.status === "done").length;
  const progress = tasks.length === 0 ? 0 : Math.round((completedStories / tasks.length) * 100);

  stats.total.textContent = String(tasks.length);
  stats.done.textContent = String(completedStories);
  stats.progress.textContent = `${progress}%`;
}

function buildTaskCard(task) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".task-card");
  const priorityBadge = fragment.querySelector(".priority-badge");
  const storyPoints = fragment.querySelector(".story-points");
  const title = fragment.querySelector(".task-title");
  const description = fragment.querySelector(".task-description");
  const assignee = fragment.querySelector(".task-assignee");
  const status = fragment.querySelector(".task-status");
  const moveLeft = fragment.querySelector(".move-left");
  const moveRight = fragment.querySelector(".move-right");
  const deleteTask = fragment.querySelector(".delete-task");

  priorityBadge.textContent = `${task.priority} priority`;
  priorityBadge.classList.add(`priority-${task.priority.toLowerCase()}`);
  storyPoints.textContent = `${task.points} pts`;
  title.textContent = task.title;
  description.textContent = task.description || "No description provided.";
  assignee.textContent = task.assignee || "Unassigned";
  status.textContent = STATUS_LABELS[task.status];

  const currentIndex = STATUSES.indexOf(task.status);
  moveLeft.disabled = currentIndex === 0;
  moveRight.disabled = currentIndex === STATUSES.length - 1;

  moveLeft.addEventListener("click", () => shiftTask(task.id, -1));
  moveRight.addEventListener("click", () => shiftTask(task.id, 1));
  deleteTask.addEventListener("click", () => removeTask(task.id));

  card.dataset.taskId = task.id;
  return fragment;
}

function shiftTask(taskId, direction) {
  tasks = tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }

    const nextIndex = STATUSES.indexOf(task.status) + direction;
    if (nextIndex < 0 || nextIndex >= STATUSES.length) {
      return task;
    }

    return { ...task, status: STATUSES[nextIndex] };
  });

  saveTasks();
  renderBoard();
}

function removeTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderBoard();
}

function addTask(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const nextTask = {
    id: createId(),
    title: String(formData.get("title")).trim(),
    description: String(formData.get("description")).trim(),
    points: Number(formData.get("points")),
    priority: String(formData.get("priority")),
    assignee: String(formData.get("assignee")).trim(),
    status: String(formData.get("status")),
  };

  if (!nextTask.title) {
    return;
  }

  tasks = [nextTask, ...tasks];
  saveTasks();
  renderBoard();
  form.reset();
  form.querySelector("#points").value = "3";
  form.querySelector("#priority").value = "Medium";
  form.querySelector("#status").value = "backlog";
}

function resetBoard() {
  tasks = [...seedTasks];
  saveTasks();
  renderBoard();
}

form.addEventListener("submit", addTask);
resetButton.addEventListener("click", resetBoard);

renderBoard();
