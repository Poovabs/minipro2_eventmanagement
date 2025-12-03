// ----- Seed data -----
const events = JSON.parse(localStorage.getItem("events")) || [
  { id: "ev-techfest", title: "TechFest 2025", date: "2025-12-10", track: "Tech", venue: "Main Auditorium",
    description: "A multi-track technology fest with workshops, talks, and hackathon." },
  { id: "ev-artexpo", title: "Art Expo", date: "2025-12-12", track: "Arts", venue: "Gallery Hall",
    description: "Student art exhibition with live demos and critiques." },
];

const sessions = JSON.parse(localStorage.getItem("sessions")) || [
  { id: "s1", eventId: "ev-techfest", title: "AI Keynote", speaker: "Dr. Rao", start: "10:00", end: "11:00", venue: "Main Auditorium", day: "Day 1" },
  { id: "s2", eventId: "ev-techfest", title: "React Workshop", speaker: "Anika Sharma", start: "11:30", end: "13:00", venue: "Lab 2", day: "Day 1" },
  { id: "s3", eventId: "ev-artexpo", title: "Digital Painting 101", speaker: "Kiran", start: "09:00", end: "10:30", venue: "Studio A", day: "Day 1" },
];

const registrations = JSON.parse(localStorage.getItem("registrations")) || [];

// ----- DOM refs -----
const eventsGrid = document.getElementById("eventsGrid");
const searchInput = document.getElementById("searchInput");
const trackFilter = document.getElementById("trackFilter");

const scheduleList = document.getElementById("scheduleList");
const dayFilter = document.getElementById("dayFilter");
const venueFilter = document.getElementById("venueFilter");
const speakerFilter = document.getElementById("speakerFilter");

const regDialog = document.getElementById("registrationDialog");
const regForm = document.getElementById("registrationForm");
const regEventTitle = document.getElementById("regEventTitle");
const regEventId = document.getElementById("regEventId");
const regFeedback = document.getElementById("regFeedback");

const tabEvents = document.getElementById("tabEvents");
const tabSchedule = document.getElementById("tabSchedule");
const tabAdmin = document.getElementById("tabAdmin");
const eventsSection = document.getElementById("eventsSection");
const scheduleSection = document.getElementById("scheduleSection");
const adminSection = document.getElementById("adminSection");

const createEventForm = document.getElementById("createEventForm");
const createSessionForm = document.getElementById("createSessionForm");
const sessionEventSelect = document.getElementById("sessionEventSelect");
const registrationsList = document.getElementById("registrationsList");

// ----- Navigation -----
function showSection(section) {
  [eventsSection, scheduleSection, adminSection].forEach(s => s.classList.remove("visible"));
  section.classList.add("visible");
  [tabEvents, tabSchedule, tabAdmin].forEach(t => t.classList.remove("active"));
  if (section === eventsSection) tabEvents.classList.add("active");
  if (section === scheduleSection) tabSchedule.classList.add("active");
  if (section === adminSection) tabAdmin.classList.add("active");
}
tabEvents.onclick = () => showSection(eventsSection);
tabSchedule.onclick = () => showSection(scheduleSection);
tabAdmin.onclick = () => showSection(adminSection);

// ----- Render helpers -----
function renderEvents() {
  const q = (searchInput.value || "").toLowerCase();
  const track = trackFilter.value;
  const filtered = events.filter(e =>
    (!track || e.track === track) &&
    (e.title.toLowerCase().includes(q) ||
     e.venue.toLowerCase().includes(q) ||
     e.track.toLowerCase().includes(q))
  );
  eventsGrid.innerHTML = filtered.map(e => `
    <article class="card event-card">
      <h3>${e.title}</h3>
      <p class="meta">${new Date(e.date).toDateString()} • ${e.track} • ${e.venue}</p>
      <p>${e.description}</p>
      <div class="footer">
        <button class="btn primary" data-register="${e.id}">Register</button>
        <button class="btn" data-view="${e.id}">View schedule</button>
      </div>
    </article>
  `).join("");

  // Attach actions
  eventsGrid.querySelectorAll("[data-register]").forEach(btn => {
    btn.onclick = () => openRegistration(btn.dataset.register);
  });
  eventsGrid.querySelectorAll("[data-view]").forEach(btn => {
    btn.onclick = () => {
      showSection(scheduleSection);
      // Pre-filter schedule for this event
      dayFilter.value = "";
      venueFilter.value = "";
      speakerFilter.value = "";
      renderSchedule(btn.dataset.view);
    };
  });
}

function initScheduleFilters() {
  const days = [...new Set(sessions.map(s => s.day))];
  dayFilter.innerHTML = `<option value="">All days</option>` + days.map(d => `<option>${d}</option>`).join("");

  const venues = [...new Set(sessions.map(s => s.venue))];
  venueFilter.innerHTML = `<option value="">All venues</option>` + venues.map(v => `<option>${v}</option>`).join("");

  const speakers = [...new Set(sessions.map(s => s.speaker))];
  speakerFilter.innerHTML = `<option value="">All speakers</option>` + speakers.map(sp => `<option>${sp}</option>`).join("");
}

function renderSchedule(eventIdFilter = "") {
  const d = dayFilter.value;
  const v = venueFilter.value;
  const sp = speakerFilter.value;

  const filtered = sessions
    .filter(s =>
      (!eventIdFilter || s.eventId === eventIdFilter) &&
      (!d || s.day === d) &&
      (!v || s.venue === v) &&
      (!sp || s.speaker === sp)
    )
    .sort((a,b) => a.start.localeCompare(b.start));

  scheduleList.innerHTML = filtered.length
    ? filtered.map(s => `
      <div class="session">
        <div class="time">${s.day} • ${s.start}–${s.end}</div>
        <div>
          <div class="title">${s.title}</div>
          <div class="speaker">Speaker: ${s.speaker}</div>
        </div>
        <div class="venue">${s.venue}</div>
      </div>
    `).join("")
    : `<p class="card">No sessions match your filters.</p>`;
}

// ----- Registration -----
function openRegistration(eventId) {
  const event = events.find(e => e.id === eventId);
  if (!event) return;
  regEventTitle.textContent = event.title;
  regEventId.value = event.id;
  regFeedback.textContent = "";
  regDialog.showModal();
}

regForm.addEventListener("close", () => {
  // dialog closed
});

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
});

regForm.addEventListener("click", (e) => {
  if (e.target.value === "confirm") {
    const data = new FormData(regForm);
    const record = {
      id: "reg-" + Math.random().toString(36).slice(2,8),
      eventId: data.get("eventId"),
      name: data.get("name"),
      email: data.get("email"),
      dept: data.get("dept"),
      year: data.get("year"),
      createdAt: new Date().toISOString()
    };

    // prevent duplicate email per event
    const dup = registrations.find(r => r.eventId === record.eventId && r.email === record.email);
    if (dup) {
      regFeedback.textContent = "You are already registered for this event.";
      return;
    }

    registrations.push(record);
    localStorage.setItem("registrations", JSON.stringify(registrations));
    regFeedback.textContent = "Registration successful! Check your email for confirmation (demo).";
    renderRegistrations();
    setTimeout(() => regDialog.close(), 800);
  }
});

// ----- Admin creation -----
function refreshSessionEventSelect() {
  sessionEventSelect.innerHTML = events.map(e => `<option value="${e.id}">${e.title}</option>`).join("");
}

createEventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(createEventForm);
  const event = {
    id: "ev-" + Math.random().toString(36).slice(2,8),
    title: data.get("title"),
    date: data.get("date"),
    track: data.get("track"),
    venue: data.get("venue"),
    description: data.get("description") || ""
  };
  events.push(event);
  localStorage.setItem("events", JSON.stringify(events));
  createEventForm.reset();
  renderEvents();
  refreshSessionEventSelect();
});

createSessionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(createSessionForm);
  const session = {
    id: "s-" + Math.random().toString(36).slice(2,8),
    eventId: data.get("eventId"),
    title: data.get("title"),
    speaker: data.get("speaker"),
    start: data.get("start"),
    end: data.get("end"),
    venue: data.get("venue"),
    day: inferDayFromEventId(data.get("eventId"))
  };
  sessions.push(session);
  localStorage.setItem("sessions", JSON.stringify(sessions));
  createSessionForm.reset();
  initScheduleFilters();
  renderSchedule();
});

function inferDayFromEventId(eventId) {
  // Simple rule: first session is Day 1; can expand later
  return "Day 1";
}

// ----- Registrations render -----
function renderRegistrations() {
  registrationsList.innerHTML = registrations.map(r => {
    const ev = events.find(e => e.id === r.eventId);
    return `<div class="item">
      <div>
        <div><strong>${r.name}</strong> • ${r.email}</div>
        <div style="color:#aab0c0">${ev ? ev.title : r.eventId} • ${new Date(r.createdAt).toLocaleString()}</div>
      </div>
      <button class="btn danger" data-del="${r.id}">Remove</button>
    </div>`;
  }).join("");

  registrationsList.querySelectorAll("[data-del]").forEach(btn => {
    btn.onclick = () => {
      const idx = registrations.findIndex(r => r.id === btn.dataset.del);
      if (idx >= 0) {
        registrations.splice(idx, 1);
        localStorage.setItem("registrations", JSON.stringify(registrations));
        renderRegistrations();
      }
    };
  });
}

// ----- Filters wiring -----
searchInput.oninput = renderEvents;
trackFilter.onchange = renderEvents;
dayFilter.onchange = () => renderSchedule();
venueFilter.onchange = () => renderSchedule();
speakerFilter.onchange = () => renderSchedule();

// ----- Boot -----
function boot() {
  renderEvents();
  initScheduleFilters();
  renderSchedule();
  refreshSessionEventSelect();
  renderRegistrations();
}
boot();
