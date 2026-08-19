/* ============================================================
   SETTINGS
   ============================================================ */

async function renderSettings() {
  document.getElementById("settingsUsername").textContent = App.currentUser.username;
  document.getElementById("f_school_settings").value = App.currentUser.school || "";
  document.getElementById("f_emis_settings").value = App.currentUser.schoolEmisCode || "";
  document.getElementById("f_teacherName_settings").value = App.currentUser.teacherName || "";
  document.getElementById("f_teacherAge_settings").value = App.currentUser.teacherAge || "";
  document.getElementById("f_teacherContact_settings").value = App.currentUser.teacherContact || "";
  document.getElementById("schoolLogoPreview").src = App.currentUser.schoolLogo || "icons/icon-192.png";
  renderRecycleBin();

  const theme = localStorage.getItem("elds_theme") || "light";
  document.getElementById("themeToggle").checked = theme === "dark";
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

function onThemeToggle(checkbox) {
  const theme = checkbox.checked ? "dark" : "light";
  localStorage.setItem("elds_theme", theme);
  applyTheme(theme);
}

async function saveSchoolProfile() {
  App.currentUser.school = document.getElementById("f_school_settings").value;
  App.currentUser.schoolEmisCode = document.getElementById("f_emis_settings").value;
  App.currentUser.teacherName = document.getElementById("f_teacherName_settings").value;
  App.currentUser.teacherAge = document.getElementById("f_teacherAge_settings").value;
  App.currentUser.teacherContact = document.getElementById("f_teacherContact_settings").value;
  await DB.put("users", App.currentUser);
  document.getElementById("navSchoolName").textContent = App.currentUser.school;
  alert("School & teacher profile updated. This will now auto-fill on every student's checklist.");
}

function onSchoolLogoSelected(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 320;
      let { width, height } = img;
      if (width > height && width > maxDim) { height *= maxDim / width; width = maxDim; }
      else if (height > maxDim) { width *= maxDim / height; height = maxDim; }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/png");
      document.getElementById("schoolLogoPreview").src = dataUrl;
      App.currentUser.schoolLogo = dataUrl;
      DB.put("users", App.currentUser);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function removeSchoolLogo() {
  App.currentUser.schoolLogo = null;
  await DB.put("users", App.currentUser);
  document.getElementById("schoolLogoPreview").src = "icons/icon-192.png";
}

async function changePassword() {
  const current = document.getElementById("f_currentPassword").value;
  const next = document.getElementById("f_newPassword").value;
  if (App.currentUser.password !== current) return alert("Current password is incorrect.");
  if (!next || next.length < 4) return alert("New password must be at least 4 characters.");
  App.currentUser.password = next;
  await DB.put("users", App.currentUser);
  alert("Password updated.");
  document.getElementById("passwordForm").reset();
}

async function clearAllData() {
  if (!confirm("This will permanently delete ALL students and assessments on this device. This cannot be undone. Continue?")) return;
  if (!confirm("Are you absolutely sure? Consider exporting a backup first.")) return;
  await DB.clear("students");
  await DB.clear("assessments");
  renderDashboard();
  renderStudentsList();
  alert("All data cleared.");
}
