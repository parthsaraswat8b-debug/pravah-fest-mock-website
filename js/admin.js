/* ==========================================================================
   PRAVAH — Admin Dashboard Script
   Client-side password gate is fine for a demo / small fest, but for real
   production use, switch to Firebase Authentication (see firebase-config.js)
   so credentials aren't sitting in the page source.
   ========================================================================== */

const EVENT_NAMES = {
  coding: "Coding Competition", hackathon: "Hackathon", bgmi: "BGMI Tournament",
  valorant: "Valorant Tournament", chess: "Chess", photography: "Photography",
  dance: "Dance", singing: "Singing", quiz: "Quiz", robotics: "Robotics"
};

const SESSION_KEY = "pravah_admin_session";

/* ---------------- Login gate ---------------- */
const loginScreen = document.getElementById("adminLogin");
const dashboard = document.getElementById("adminDashboard");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

function showDashboard() {
  loginScreen.hidden = true;
  dashboard.hidden = false;
  initDashboard();
}

if (sessionStorage.getItem(SESSION_KEY) === "true") {
  showDashboard();
}

loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const pwd = document.getElementById("adminPassword").value;
  if (pwd === window.LOCAL_ADMIN_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, "true");
    loginError.hidden = true;
    showDashboard();
  } else {
    loginError.hidden = false;
  }
});

document.getElementById("togglePwd").addEventListener("click", () => {
  const input = document.getElementById("adminPassword");
  input.type = input.type === "password" ? "text" : "password";
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
});

/* ---------------- Dashboard ---------------- */
let allRegistrations = [];

async function initDashboard() {
  populateEventFilters();
  await loadRegistrations();

  document.getElementById("searchInput").addEventListener("input", renderTable);
  document.getElementById("filterEvent").addEventListener("change", renderTable);
  document.getElementById("sortBy").addEventListener("change", renderTable);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("exportXlsxBtn").addEventListener("click", exportXlsx);
  document.getElementById("editForm").addEventListener("submit", saveEdit);
}

function populateEventFilters() {
  const filterSelect = document.getElementById("filterEvent");
  const editSelect = document.getElementById("editEvent");
  Object.entries(EVENT_NAMES).forEach(([id, name]) => {
    filterSelect.insertAdjacentHTML("beforeend", `<option value="${id}">${name}</option>`);
    editSelect.insertAdjacentHTML("beforeend", `<option value="${id}">${name}</option>`);
  });
}

async function loadRegistrations() {
  allRegistrations = await PravahDB.getRegistrations();
  renderStats();
  renderTable();
}

function renderStats() {
  const total = allRegistrations.length;
  document.getElementById("statTotal").textContent = total;

  const todayStr = new Date().toDateString();
  const today = allRegistrations.filter(r => new Date(r.createdAt).toDateString() === todayStr).length;
  document.getElementById("statToday").textContent = today;

  const counts = {};
  allRegistrations.forEach(r => { counts[r.event] = (counts[r.event] || 0) + 1; });
  const activeEvents = Object.keys(counts).length;
  document.getElementById("statEvents").textContent = activeEvents;

  const topEventId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById("statTopEvent").textContent = topEventId ? EVENT_NAMES[topEventId[0]] || topEventId[0] : "—";

  const perEventEl = document.getElementById("perEventStats");
  perEventEl.innerHTML = "";
  Object.entries(EVENT_NAMES).forEach(([id, name]) => {
    const count = counts[id] || 0;
    perEventEl.insertAdjacentHTML("beforeend", `
      <div class="col-6 col-md-4 col-lg-2">
        <div class="per-event-stat"><span>${name}</span><b>${count}</b></div>
      </div>`);
  });
}

function getFilteredSortedData() {
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const eventFilter = document.getElementById("filterEvent").value;
  const sortBy = document.getElementById("sortBy").value;

  let data = allRegistrations.filter(r => {
    const matchesQuery = !q || [r.fullName, r.rollNumber, r.email, r.phone, r.collegeName]
      .filter(Boolean).some(v => v.toLowerCase().includes(q));
    const matchesEvent = !eventFilter || r.event === eventFilter;
    return matchesQuery && matchesEvent;
  });

  data.sort((a, b) => {
    switch (sortBy) {
      case "date_asc": return new Date(a.createdAt) - new Date(b.createdAt);
      case "name_asc": return (a.fullName || "").localeCompare(b.fullName || "");
      case "name_desc": return (b.fullName || "").localeCompare(a.fullName || "");
      case "date_desc":
      default: return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });
  return data;
}

function renderTable() {
  const tbody = document.getElementById("regTableBody");
  const emptyState = document.getElementById("emptyState");
  const data = getFilteredSortedData();

  tbody.innerHTML = "";
  emptyState.hidden = data.length > 0;

  data.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(r.fullName)}</td>
      <td>${escapeHtml(r.rollNumber)}</td>
      <td>${escapeHtml(r.collegeName)}</td>
      <td>${escapeHtml(EVENT_NAMES[r.event] || r.event)}</td>
      <td>${escapeHtml(r.phone)}</td>
      <td>${escapeHtml(r.email)}</td>
      <td>${escapeHtml(r.teamName) || "—"}</td>
      <td>${new Date(r.createdAt).toLocaleString()}</td>
      <td>
        <button class="table-action-btn" data-action="edit" data-id="${r.id}" title="Edit"><i class="bi bi-pencil-fill"></i></button>
        <button class="table-action-btn danger" data-action="delete" data-id="${r.id}" title="Delete"><i class="bi bi-trash-fill"></i></button>
      </td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('[data-action="edit"]').forEach(btn => btn.addEventListener("click", () => openEdit(btn.dataset.id)));
  tbody.querySelectorAll('[data-action="delete"]').forEach(btn => btn.addEventListener("click", () => deleteRegistration(btn.dataset.id)));
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ---------------- Edit ---------------- */
const editModal = new bootstrap.Modal(document.getElementById("editModal"));

function openEdit(id) {
  const r = allRegistrations.find(x => x.id === id);
  if (!r) return;
  document.getElementById("editId").value = r.id;
  document.getElementById("editFullName").value = r.fullName || "";
  document.getElementById("editCollegeName").value = r.collegeName || "";
  document.getElementById("editRollNumber").value = r.rollNumber || "";
  document.getElementById("editEmail").value = r.email || "";
  document.getElementById("editPhone").value = r.phone || "";
  document.getElementById("editEmergencyContact").value = r.emergencyContact || "";
  document.getElementById("editDepartment").value = r.department || "";
  document.getElementById("editEvent").value = r.event || "";
  document.getElementById("editTeamName").value = r.teamName || "";
  document.getElementById("editTeamMembers").value = r.teamMembers || "";
  document.getElementById("editNotes").value = r.notes || "";
  editModal.show();
}

async function saveEdit(e) {
  e.preventDefault();
  const id = document.getElementById("editId").value;
  const updates = {
    fullName: document.getElementById("editFullName").value.trim(),
    collegeName: document.getElementById("editCollegeName").value.trim(),
    rollNumber: document.getElementById("editRollNumber").value.trim(),
    email: document.getElementById("editEmail").value.trim(),
    phone: document.getElementById("editPhone").value.trim(),
    emergencyContact: document.getElementById("editEmergencyContact").value.trim(),
    department: document.getElementById("editDepartment").value.trim(),
    event: document.getElementById("editEvent").value,
    teamName: document.getElementById("editTeamName").value.trim(),
    teamMembers: document.getElementById("editTeamMembers").value.trim(),
    notes: document.getElementById("editNotes").value.trim()
  };
  await PravahDB.updateRegistration(id, updates);
  editModal.hide();
  await loadRegistrations();
}

/* ---------------- Delete ---------------- */
async function deleteRegistration(id) {
  const r = allRegistrations.find(x => x.id === id);
  if (!r) return;
  if (!confirm(`Delete the registration for "${r.fullName}"? This cannot be undone.`)) return;
  await PravahDB.deleteRegistration(id);
  await loadRegistrations();
}

/* ---------------- Export ---------------- */
function exportCsv() {
  const data = getFilteredSortedData();
  if (!data.length) { alert("No records to export."); return; }
  const headers = ["Full Name","College","Roll Number","Email","Phone","Emergency Contact","Department","Year","Gender","Event","Team Name","Team Members","Notes","Registered At"];
  const rows = data.map(r => [
    r.fullName, r.collegeName, r.rollNumber, r.email, r.phone, r.emergencyContact, r.department, r.year, r.gender,
    EVENT_NAMES[r.event] || r.event, r.teamName, r.teamMembers, r.notes, r.createdAt
  ]);
  const csv = [headers, ...rows].map(row =>
    row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
  ).join("\n");

  downloadBlob(csv, "pravah_registrations.csv", "text/csv;charset=utf-8;");
}

function exportXlsx() {
  const data = getFilteredSortedData();
  if (!data.length) { alert("No records to export."); return; }
  const rows = data.map(r => ({
    "Full Name": r.fullName, "College": r.collegeName, "Roll Number": r.rollNumber, "Email": r.email,
    "Phone": r.phone, "Emergency Contact": r.emergencyContact, "Department": r.department, "Year": r.year,
    "Gender": r.gender, "Event": EVENT_NAMES[r.event] || r.event, "Team Name": r.teamName,
    "Team Members": r.teamMembers, "Notes": r.notes, "Registered At": r.createdAt
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Registrations");
  XLSX.writeFile(wb, "pravah_registrations.xlsx");
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
