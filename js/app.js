/* ============================================================
   CORE APP: auth, routing, age->checklist logic, dashboard
   ============================================================ */

const App = {
  currentUser: null,
  currentView: "dashboard",

  async init() {
    await dbOpen();
    await seedDefaultUsers();
    this.bindLogin();
    bindAutoCapitalize();
    startClock();
    // auto-login if remembered
    const remembered = localStorage.getItem("elds_remember_user");
    if (remembered) {
      const u = await DB.get("users", remembered);
      if (u) return this.enterApp(u);
    }
    showLogin();
  },

  bindLogin() {
    const form = document.getElementById("loginForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value;
      const remember = document.getElementById("loginRemember").checked;
      const err = document.getElementById("loginError");
      err.textContent = "";
      const user = await DB.get("users", username.toLowerCase());
      if (!user || user.password !== password) {
        err.textContent = "Invalid username or password.";
        return;
      }
      if (remember) localStorage.setItem("elds_remember_user", user.username);
      this.enterApp(user);
    });
  },

  enterApp(user) {
    this.currentUser = user;
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("appShell").classList.remove("hidden");
    document.getElementById("navUserName").textContent = user.displayName + " (" + capitalize(user.role) + ")";
    document.getElementById("navSchoolName").textContent = user.school || "Government School";
    navigateTo("dashboard");
  },

  logout() {
    localStorage.removeItem("elds_remember_user");
    this.currentUser = null;
    document.getElementById("appShell").classList.add("hidden");
    document.getElementById("loginScreen").classList.remove("hidden");
    document.getElementById("loginForm").reset();
  }
};

async function seedDefaultUsers() {
  const existing = await DB.all("users");
  if (existing.length) return;
  const defaults = [
    { username: "teacher", password: "teacher123", role: "teacher", displayName: "Class Teacher",
      school: "", schoolEmisCode: "", teacherName: "", teacherAge: "", teacherContact: "" }
  ];
  for (const u of defaults) await DB.put("users", u);
}

function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

/* ---------- AUTO-CAPITALIZE (name-type fields) ---------- */
// Applies to any input/textarea with class "autocap": capitalizes the first
// letter of every word automatically, so teachers never have to hold Shift.
function toTitleCase(str) {
  return str.replace(/\b\p{L}/gu, ch => ch.toUpperCase());
}
function bindAutoCapitalize() {
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.classList || !el.classList.contains("autocap")) return;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") return;
    const pos = el.selectionStart;
    const before = el.value;
    const after = toTitleCase(before);
    if (before !== after) {
      el.value = after;
      if (pos !== null) el.setSelectionRange(pos, pos);
    }
  });
}

function showLogin() {
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
}

function startClock() {
  const dateEl = document.getElementById("liveDate");
  const timeEl = document.getElementById("liveTime");
  function tick() {
    const now = new Date();
    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    if (timeEl) timeEl.textContent = now.toLocaleTimeString();
  }
  tick();
  setInterval(tick, 1000);
}

/* ---------- AGE CALCULATION & CHECKLIST AUTO-ASSIGNMENT ---------- */

// Returns {years, months, days, totalMonths}
function calcExactAge(dobStr, onDateStr) {
  const dob = new Date(dobStr);
  const on = onDateStr ? new Date(onDateStr) : new Date();
  if (isNaN(dob.getTime())) return null;
  let years = on.getFullYear() - dob.getFullYear();
  let months = on.getMonth() - dob.getMonth();
  let days = on.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(on.getFullYear(), on.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days, totalMonths: years * 12 + months };
}

function formatAge(a) {
  if (!a) return "-";
  return `${a.years}y ${a.months}m ${a.days}d`;
}

// THE CORE RULE:
// 3y0m - 3y11m  -> checklist "3"
// 4y0m - 4y11m  -> checklist "4"
// 5y0m and ANY age above (5,6,7,...)  -> checklist "5" (ALWAYS, never a new bucket)
// below 3y0m -> not yet eligible (defaults to 3, teacher can override)
function assignChecklistByAge(age) {
  if (!age) return 3;
  if (age.years < 3) return 3;
  if (age.years === 3) return 3;
  if (age.years === 4) return 4;
  return 5; // 5,6,7,8,9,10,11,12+... ALWAYS the 5-year checklist
}

/* ---------- SIMPLE HASH ROUTER ---------- */

const VIEWS = ["dashboard", "students", "assessment", "reports", "ecceKit", "timetable", "print", "settings"];

function navigateTo(view, param) {
  if (!VIEWS.includes(view)) view = "dashboard";
  App.currentView = view;
  document.querySelectorAll(".nav-link").forEach(el => {
    el.classList.toggle("active", el.dataset.view === view);
  });
  document.querySelectorAll(".view").forEach(el => el.classList.add("hidden"));
  document.getElementById("view-" + view).classList.remove("hidden");
  document.getElementById("mobileNav").classList.remove("open");

  if (view === "dashboard") renderDashboard();
  if (view === "students") renderStudentsList();
  if (view === "assessment") renderAssessmentEntry(param);
  if (view === "reports") renderReports();
  if (view === "ecceKit") renderEcceKitList();
  if (view === "timetable") renderTimetable();
  if (view === "settings") renderSettings();
}

/* ---------- DASHBOARD ---------- */

async function renderDashboard() {
  const students = (await DB.all("students")).filter(s => !s.deleted);
  const assessments = await DB.all("assessments");

  const boys = students.filter(s => s.gender === "M").length;
  const girls = students.filter(s => s.gender === "F").length;

  const today = new Date().toDateString();
  const todayCount = assessments.filter(a => new Date(a.updatedAt).toDateString() === today).length;

  const completed = assessments.filter(a => a.status === "completed").length;
  const pending = students.length - completed > 0 ? students.length - completed : 0;

  document.getElementById("statTotalStudents").textContent = students.length;
  document.getElementById("statBoys").textContent = boys;
  document.getElementById("statGirls").textContent = girls;
  document.getElementById("statCompleted").textContent = completed;
  document.getElementById("statPending").textContent = pending;
  document.getElementById("statToday").textContent = todayCount;

  document.getElementById("stat3y").textContent = students.filter(s => s.ageGroup === 3).length;
  document.getElementById("stat4y").textContent = students.filter(s => s.ageGroup === 4).length;
  document.getElementById("stat5y").textContent = students.filter(s => s.ageGroup === 5).length;
}
