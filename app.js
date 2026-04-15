const API = "http://127.0.0.1:8000";

// -------------------- AUTH --------------------
let token = localStorage.getItem("token") || null;

// -------------------- STATE --------------------
let fleets = [];
let events = [];

// -------------------- NOTIFICATIONS --------------------
if ("Notification" in window) {
  Notification.requestPermission();
}

// ==================== AUTH ====================

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (data.access_token) {
    token = data.access_token;
    localStorage.setItem("token", token);

    alert("Login successful 🔥");
    loadData();
  } else {
    alert("Login failed");
  }
}

async function register() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  await fetch(`${API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  alert("User created 🔥");
}

// ==================== LOAD DATA ====================

async function loadData() {
  if (!token) return;

  const fleetsRes = await fetch(`${API}/fleets?token=${token}`);
  fleets = await fleetsRes.json();

  const eventsRes = await fetch(`${API}/events?token=${token}`);
  events = await eventsRes.json();

  renderFleets();
  renderEvents();
}

// ==================== CREATE FLEET ====================

async function addFleet() {
  const name = document.getElementById("fleetName").value;
  const time = parseInt(document.getElementById("fleetTime").value);

  if (!name || !time) return alert("Fill all fields");

  const fleet = {
    id: Date.now(),
    name,
    endTime: Date.now() + time * 1000
  };

  await fetch(`${API}/fleets?token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fleet)
  });

  loadData();
}

// ==================== CREATE EVENT ====================

async function addEvent() {
  const name = document.getElementById("eventName").value;
  const time = parseInt(document.getElementById("eventTime").value);

  if (!name || !time) return alert("Fill all fields");

  const event = {
    id: Date.now(),
    name,
    endTime: Date.now() + time * 1000
  };

  await fetch(`${API}/events?token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event)
  });

  loadData();
}

// ==================== DELETE ====================

async function deleteFleet(id) {
  await fetch(`${API}/fleets/${id}?token=${token}`, {
    method: "DELETE"
  });
  loadData();
}

async function deleteEvent(id) {
  await fetch(`${API}/events/${id}?token=${token}`, {
    method: "DELETE"
  });
  loadData();
}

// ==================== UI HELPERS ====================

function notify(title, message) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      body: message,
      icon: "https://cdn-icons-png.flaticon.com/512/1040/1040230.png"
    });
  }
}

function playSound() {
  const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
  audio.play();
}

// ==================== RENDER ====================

function renderFleets() {
  const list = document.getElementById("fleetList");
  list.innerHTML = "";

  fleets.forEach(fleet => {
    const li = document.createElement("li");
    li.id = fleet.id;
    list.appendChild(li);
  });
}

function renderEvents() {
  const list = document.getElementById("eventList");
  list.innerHTML = "";

  events.forEach(event => {
    const li = document.createElement("li");
    li.id = "event-" + event.id;
    list.appendChild(li);
  });
}

// ==================== TIMER ENGINE ====================

setInterval(() => {
  const now = Date.now();

  fleets.forEach(fleet => {
    const li = document.getElementById(fleet.id);
    if (!li) return;

    const remaining = fleet.endTime - now;

    let className = "active";
    let display = "";

    if (remaining <= 0) {
      className = "finished";
      display = "DONE";
    } else {
      const m = Math.floor(remaining / 60000);
      const s = Math.floor((remaining % 60000) / 1000);
      display = `${m}m ${s}s`;

      if (remaining < 60000) className = "critical";
      else if (remaining < 300000) className = "warning";
    }

    li.className = className;

    const total = 300000;
    const progress = Math.max(0, 100 - (remaining / total) * 100);

    li.innerHTML = `
      <span>🚜 ${fleet.name}</span>
      <span>${display}</span>
      <button onclick="deleteFleet(${fleet.id})">❌</button>

      <div class="progress">
        <div class="progress-bar" style="width:${progress}%"></div>
      </div>
    `;
  });

  events.forEach(event => {
    const li = document.getElementById("event-" + event.id);
    if (!li) return;

    const remaining = event.endTime - now;

    let className = "active";
    let display = "";

    if (remaining <= 0) {
      className = "finished";
      display = "DONE";
    } else {
      const m = Math.floor(remaining / 60000);
      const s = Math.floor((remaining % 60000) / 1000);
      display = `${m}m ${s}s`;

      if (remaining < 60000) className = "critical";
      else if (remaining < 300000) className = "warning";
    }

    li.className = className;

    const total = 300000;
    const progress = Math.max(0, 100 - (remaining / total) * 100);

    li.innerHTML = `
      <span>🎯 ${event.name}</span>
      <span>${display}</span>
      <button onclick="deleteEvent(${event.id})">❌</button>

      <div class="progress">
        <div class="progress-bar" style="width:${progress}%"></div>
      </div>
    `;
  });

}, 1000);

// ==================== INIT ====================

loadData();