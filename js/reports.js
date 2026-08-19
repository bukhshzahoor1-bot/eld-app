/* ============================================================
   REPORTS + CHARTS (lightweight canvas, no external libs)
   ============================================================ */

async function renderReports() {
  const students = (await DB.all("students")).filter(s => !s.deleted);
  const assessments = await DB.all("assessments");

  const byAge = { 3: 0, 4: 0, 5: 0 };
  students.forEach(s => byAge[s.ageGroup] = (byAge[s.ageGroup] || 0) + 1);
  drawPieChart("chartAgeGroup", [
    { label: "3 Years", value: byAge[3], color: "#2f7fd6" },
    { label: "4 Years", value: byAge[4], color: "#f2a53f" },
    { label: "5 Years", value: byAge[5], color: "#3fae5c" }
  ]);

  const byGender = { M: 0, F: 0 };
  students.forEach(s => byGender[s.gender] = (byGender[s.gender] || 0) + 1);
  drawPieChart("chartGender", [
    { label: "Boys", value: byGender.M, color: "#2f7fd6" },
    { label: "Girls", value: byGender.F, color: "#d6558f" }
  ]);

  const levelCounts = {};
  ["Outstanding","Excellent","Very Good","Good","Developing","Needs Support"].forEach(l => levelCounts[l] = 0);
  assessments.filter(a => a.status === "completed").forEach(a => {
    if (levelCounts[a.finalLevel] !== undefined) levelCounts[a.finalLevel]++;
  });
  drawBarChart("chartPerformance", Object.entries(levelCounts).map(([k, v]) => ({ label: k, value: v })));

  const classCounts = {};
  students.forEach(s => { const c = s.className || "Unassigned"; classCounts[c] = (classCounts[c] || 0) + 1; });
  const teacherTable = document.getElementById("teacherReportTable");
  teacherTable.innerHTML = Object.entries(classCounts).map(([c, n]) =>
    `<tr><td>${escapeHtml(c)}</td><td>${n}</td></tr>`).join("") || `<tr><td colspan="2">No data</td></tr>`;

  document.getElementById("reportCompleted").textContent = assessments.filter(a => a.status === "completed").length;
  document.getElementById("reportPending").textContent = students.length - assessments.filter(a => a.status === "completed").length;
}

function drawPieChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let start = -Math.PI / 2;
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 10;
  data.forEach(d => {
    const angle = (d.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = d.color;
    ctx.fill();
    start += angle;
  });
  // legend
  let ly = h + 6;
}

function drawBarChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(1, ...data.map(d => d.value));
  const barW = w / data.length;
  ctx.font = "10px sans-serif";
  data.forEach((d, i) => {
    const barH = (d.value / max) * (h - 30);
    const x = i * barW + 6;
    ctx.fillStyle = "#2f7fd6";
    ctx.fillRect(x, h - barH - 20, barW - 12, barH);
    ctx.fillStyle = "#333";
    ctx.fillText(d.value, x, h - barH - 24);
    ctx.save();
    ctx.translate(x + (barW - 12) / 2, h - 6);
    ctx.rotate(0);
    ctx.textAlign = "center";
    ctx.fillText(d.label.split(" ")[0], 0, 0);
    ctx.restore();
  });
}

/* ---------- IMPORT / EXPORT / BACKUP ---------- */

function toCSV(rows, headers) {
  const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(",")];
  rows.forEach(r => lines.push(headers.map(h => esc(r[h])).join(",")));
  return lines.join("\r\n");
}

function downloadFile(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function exportStudentsCSV() {
  const students = (await DB.all("students")).filter(s => !s.deleted);
  const headers = ["bFormNumber","regNo","rollNo","name","fatherName","fatherCnic","gender","dob","ageGroup","className","section","district","village","parentMobile","address","bloodGroup"];
  downloadFile("elds_students.csv", toCSV(students, headers), "text/csv");
}

async function exportStudentsJSON() {
  const students = (await DB.all("students")).filter(s => !s.deleted);
  downloadFile("elds_students.json", JSON.stringify(students, null, 2), "application/json");
}

async function exportFullDatabaseJSON() {
  const students = await DB.all("students");
  const assessments = await DB.all("assessments");
  const payload = { exportedAt: new Date().toISOString(), students, assessments };
  downloadFile(`elds_backup_${Date.now()}.json`, JSON.stringify(payload, null, 2), "application/json");
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length);
  const headers = splitCSVLine(lines[0]);
  return lines.slice(1).map(line => {
    const vals = splitCSVLine(line);
    const obj = {};
    headers.forEach((h, i) => obj[h] = vals[i] ?? "");
    return obj;
  });
}
function splitCSVLine(line) {
  const out = []; let cur = ""; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { out.push(cur); cur = ""; }
      else cur += c;
    }
  }
  out.push(cur);
  return out;
}

async function importStudentsFile(input) {
  const file = input.files[0];
  if (!file) return;
  const text = await file.text();
  let rows;
  if (file.name.endsWith(".json")) rows = JSON.parse(text);
  else rows = parseCSV(text);

  if (!confirm(`Import ${rows.length} student record(s)? Existing records with the same B-Form Number will be updated.`)) return;

  const existing = await DB.all("students");
  for (const row of rows) {
    const match = existing.find(s => s.bFormNumber && row.bFormNumber && s.bFormNumber === row.bFormNumber);
    const base = match || emptyStudent();
    const merged = { ...base, ...row };
    merged.ageGroup = parseInt(merged.ageGroup, 10) || assignChecklistByAge(calcExactAge(merged.dob));
    merged.id = base.id;
    merged.updatedAt = Date.now();
    await DB.put("students", merged);
  }
  alert("Import complete.");
  renderStudentsList();
  renderDashboard();
}

async function importBackupFile(input) {
  const file = input.files[0];
  if (!file) return;
  const text = await file.text();
  const data = JSON.parse(text);
  if (!confirm("Restore from this backup? This will merge with your current data (existing records with matching IDs will be overwritten).")) return;
  for (const s of data.students || []) await DB.put("students", s);
  for (const a of data.assessments || []) await DB.put("assessments", a);
  alert("Backup restored.");
  renderDashboard();
  renderStudentsList();
}
