/* ============================================================
   STUDENT MANAGEMENT
   ============================================================ */

let _studentEditingId = null;
let _studentPhotoData = null;

function emptyStudent() {
  return {
    id: uid("stu"),
    bFormNumber: "", regNo: "", rollNo: "",
    name: "", fatherName: "", fatherCnic: "",
    gender: "M", dob: "",
    ageGroup: 3, ageOverride: false,
    className: "", section: "",
    district: "", village: "", parentMobile: "", address: "",
    bloodGroup: "", medicalNotes: "", remarks: "",
    photo: null,
    deleted: false,
    createdAt: Date.now(), updatedAt: Date.now()
  };
}

/* ---------- LIST VIEW ---------- */

async function renderStudentsList() {
  const search = document.getElementById("studentSearch")?.value?.toLowerCase() || "";
  const filterAge = document.getElementById("filterAgeGroup")?.value || "";
  const filterGender = document.getElementById("filterGender")?.value || "";
  const sortBy = document.getElementById("sortStudents")?.value || "name";

  let students = (await DB.all("students")).filter(s => !s.deleted);

  if (search) {
    students = students.filter(s =>
      (s.name || "").toLowerCase().includes(search) ||
      (s.bFormNumber || "").toLowerCase().includes(search) ||
      (s.fatherName || "").toLowerCase().includes(search) ||
      (s.fatherCnic || "").toLowerCase().includes(search) ||
      (s.village || "").toLowerCase().includes(search) ||
      (s.parentMobile || "").toLowerCase().includes(search)
    );
  }
  if (filterAge) students = students.filter(s => String(s.ageGroup) === filterAge);
  if (filterGender) students = students.filter(s => s.gender === filterGender);

  students.sort((a, b) => {
    if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
    if (sortBy === "age") return (a.ageGroup || 0) - (b.ageGroup || 0);
    if (sortBy === "recent") return b.createdAt - a.createdAt;
    return 0;
  });

  const tbody = document.getElementById("studentsTableBody");
  const assessments = await DB.all("assessments");
  const statusByStudent = {};
  assessments.forEach(a => statusByStudent[a.studentId] = a.status);

  tbody.innerHTML = students.map(s => {
    const age = calcExactAge(s.dob);
    const status = statusByStudent[s.id] || "pending";
    return `<tr data-id="${s.id}">
      <td><input type="checkbox" class="rowCheck" value="${s.id}"></td>
      <td>${s.photo ? `<img src="${s.photo}" class="thumb">` : `<div class="thumb placeholder">${(s.name||"?")[0]}</div>`}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.bFormNumber)}</td>
      <td>${s.gender === "M" ? "Boy" : "Girl"}</td>
      <td>${formatAge(age)}</td>
      <td><span class="badge">${s.ageGroup} Years</span></td>
      <td>${escapeHtml(s.className || "-")}</td>
      <td><span class="badge ${status === 'completed' ? 'badge-green' : 'badge-amber'}">${capitalize(status)}</span></td>
      <td class="actions">
        <button class="btn-icon" title="Assess" onclick="navigateTo('assessment','${s.id}')">📝</button>
        <button class="btn-icon" title="Edit" onclick="openStudentForm('${s.id}')">✏️</button>
        <button class="btn-icon" title="Print Checklist" onclick="printSingleStudent('${s.id}')">🖨️</button>
        <button class="btn-icon" title="Print Profile" onclick="printSingleStudentProfile('${s.id}')">📇</button>
        <button class="btn-icon" title="Delete" onclick="deleteStudent('${s.id}')">🗑️</button>
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="10" class="empty-row">No students found. Tap "+ Add Student" to begin.</td></tr>`;

  document.getElementById("studentsCount").textContent = students.length + " student(s)";
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- ADD / EDIT FORM ---------- */

function openStudentForm(id) {
  _studentEditingId = id || null;
  _studentPhotoData = null;
  document.getElementById("studentModalTitle").textContent = id ? "Edit Student" : "Add Student";
  document.getElementById("studentForm").reset();
  document.getElementById("photoPreview").src = "icons/avatar-placeholder.svg";
  document.getElementById("modalAgeCalc").textContent = "";

  if (id) {
    DB.get("students", id).then(s => {
      if (!s) return;
      for (const key of Object.keys(emptyStudent())) {
        const el = document.getElementById("f_" + key);
        if (el && key !== "photo") el.value = s[key] ?? "";
      }
      if (s.photo) { document.getElementById("photoPreview").src = s.photo; _studentPhotoData = s.photo; }
      updateModalAgePreview();
    });
  }
  document.getElementById("studentModal").classList.remove("hidden");
}

function closeStudentForm() {
  document.getElementById("studentModal").classList.add("hidden");
}

function updateModalAgePreview() {
  const dob = document.getElementById("f_dob").value;
  const out = document.getElementById("modalAgeCalc");
  if (!dob) { out.textContent = ""; return; }
  const age = calcExactAge(dob);
  const group = assignChecklistByAge(age);
  out.innerHTML = `Age: <b>${formatAge(age)}</b> &rarr; Auto-assigned to <b>${group}-Year Checklist</b>`;
  document.getElementById("f_ageGroup").value = group;
}

function onPhotoSelected(input) {
  const file = input.files[0];
  if (!file) return;
  // Opens the move/zoom/crop editor; the compressed, cropped result
  // comes back via this callback once the user presses Set/Confirm.
  openPhotoEditor(file, (dataUrl) => {
    _studentPhotoData = dataUrl;
    document.getElementById("photoPreview").src = dataUrl;
  });
  input.value = ""; // allow re-selecting the same file again later
}

function removePhoto() {
  _studentPhotoData = null;
  document.getElementById("photoPreview").src = "icons/avatar-placeholder.svg";
}

async function saveStudentForm(e) {
  e.preventDefault();
  const base = _studentEditingId ? await DB.get("students", _studentEditingId) : emptyStudent();
  const data = { ...base };
  for (const key of Object.keys(emptyStudent())) {
    const el = document.getElementById("f_" + key);
    if (el) data[key] = el.type === "checkbox" ? el.checked : el.value;
  }
  data.ageGroup = parseInt(document.getElementById("f_ageGroup").value || "3", 10);
  data.photo = _studentPhotoData;
  data.updatedAt = Date.now();
  if (!data.name.trim()) { alert("Student name is required."); return; }

  // duplicate detection (same name + dob + father name, excluding self)
  const all = await DB.all("students");
  const dup = all.find(s => !s.deleted && s.id !== data.id &&
    s.name.trim().toLowerCase() === data.name.trim().toLowerCase() &&
    s.dob === data.dob && s.fatherName.trim().toLowerCase() === (data.fatherName || "").trim().toLowerCase());
  if (dup && !confirm(`A student named "${data.name}" with the same date of birth and father's name already exists. Save anyway?`)) {
    return;
  }

  await DB.put("students", data);
  closeStudentForm();
  renderStudentsList();
  renderDashboard();
}

async function deleteStudent(id) {
  if (!confirm("Move this student to Recycle Bin?")) return;
  const s = await DB.get("students", id);
  if (!s) return;
  s.deleted = true;
  s.deletedAt = Date.now();
  await DB.put("students", s);
  renderStudentsList();
  renderDashboard();
}

async function restoreStudent(id) {
  const s = await DB.get("students", id);
  if (!s) return;
  s.deleted = false;
  delete s.deletedAt;
  await DB.put("students", s);
  renderRecycleBin();
  renderStudentsList();
}

async function permanentlyDeleteStudent(id) {
  if (!confirm("Permanently delete this student? This cannot be undone.")) return;
  await DB.delete("students", id);
  renderRecycleBin();
}

async function renderRecycleBin() {
  const list = document.getElementById("recycleBinList");
  if (!list) return;
  const deleted = (await DB.all("students")).filter(s => s.deleted);
  list.innerHTML = deleted.map(s => `
    <div class="recycle-item">
      <span>${escapeHtml(s.name)} (${escapeHtml(s.bFormNumber || "-")})</span>
      <div>
        <button class="btn btn-small" onclick="restoreStudent('${s.id}')">Restore</button>
        <button class="btn btn-small btn-danger" onclick="permanentlyDeleteStudent('${s.id}')">Delete Forever</button>
      </div>
    </div>`).join("") || `<p class="muted">Recycle bin is empty.</p>`;
}

/* ---------- BULK SELECT ---------- */

function getSelectedStudentIds() {
  return Array.from(document.querySelectorAll(".rowCheck:checked")).map(el => el.value);
}

function toggleSelectAllStudents(checkbox) {
  document.querySelectorAll(".rowCheck").forEach(el => el.checked = checkbox.checked);
}

async function bulkDeleteSelected() {
  const ids = getSelectedStudentIds();
  if (!ids.length) return alert("Select at least one student.");
  if (!confirm(`Move ${ids.length} student(s) to Recycle Bin?`)) return;
  for (const id of ids) {
    const s = await DB.get("students", id);
    if (s) { s.deleted = true; s.deletedAt = Date.now(); await DB.put("students", s); }
  }
  renderStudentsList();
  renderDashboard();
}
