/* ============================================================
   PRINT SYSTEM — reproduces the ORIGINAL checklist layout
   Uses the browser's native print dialog, which on Android/iOS
   already lets the teacher choose Save PDF, Share, or any
   connected (WiFi/Bluetooth/USB) printer — no extra code needed.
   ============================================================ */

async function buildStudentPrintHTML(student, assessment) {
  const checklist = ELDS_CHECKLISTS[student.ageGroup] || ELDS_CHECKLISTS[3];
  const age = calcExactAge(student.dob);
  const scores = assessment ? assessment.scores : {};
  const u = App.currentUser || {};

  const domainsHtml = checklist.domains.map(domain => `
    <div class="p-domain">
      <div class="p-domain-title">${domain.title}</div>
      ${domain.standard ? `<div class="p-standard">${domain.standard}</div>` : ""}
      ${domain.subdomains.map(sd => `
        <table class="p-table">
          <thead>
            <tr>
              <th class="p-idx" rowspan="2">${sd.title !== "Indicators" ? "" : "#"}</th>
              <th rowspan="2">${sd.title !== "Indicators" ? sd.title : "Indicators"}${sd.standard ? `<div class="p-standard-inline">Standard: ${sd.standard}</div>` : ""}</th>
              <th colspan="3">Performance level/ Scale</th>
            </tr>
            <tr><th>1</th><th>2</th><th>3</th></tr>
          </thead>
          <tbody>
            ${sd.items.map(([code, text]) => `
              <tr>
                <td class="p-idx">${code}</td>
                <td>${escapeHtml(text)}</td>
                <td class="p-cell">${scores[code] === 1 ? "&#10003;" : ""}</td>
                <td class="p-cell">${scores[code] === 2 ? "&#10003;" : ""}</td>
                <td class="p-cell">${scores[code] === 3 ? "&#10003;" : ""}</td>
              </tr>`).join("")}
          </tbody>
        </table>`).join("")}
    </div>`).join("");

  return `
  <div class="print-page">
    <div class="p-header">
      <h1>Early Learning &amp; Development Standards</h1>
      <h2>Assessment Checklist for ${checklist.ageLabel}</h2>
    </div>
    <table class="p-info">
      <tr><td class="p-label">Name of the Child:</td><td class="p-val">${escapeHtml(student.name)}</td>
          <td class="p-label">Father/ Guardian:</td><td class="p-val">${escapeHtml(student.fatherName)}</td></tr>
      <tr><td class="p-label">Father CNIC:</td><td class="p-val">${escapeHtml(student.fatherCnic)}</td>
          <td class="p-label">Gender:</td><td class="p-val">${student.gender === 'M' ? 'Boy' : 'Girl'}</td></tr>
      <tr><td class="p-label">Date of Birth:</td><td class="p-val">${student.dob || ""}</td>
          <td class="p-label">Age of the Child:</td><td class="p-val">${formatAge(age)}</td></tr>
      <tr><td class="p-label">Name of the School:</td><td class="p-val">${escapeHtml(u.school)}</td>
          <td class="p-label">EMIS Code:</td><td class="p-val">${escapeHtml(u.schoolEmisCode)}</td></tr>
      <tr><td class="p-label">Name of the Teacher:</td><td class="p-val">${escapeHtml(u.teacherName || u.displayName)}</td>
          <td class="p-label">Teacher Contact:</td><td class="p-val">${escapeHtml(u.teacherContact)}</td></tr>
      <tr><td class="p-label">Teacher Age:</td><td class="p-val">${escapeHtml(u.teacherAge)}</td>
          <td class="p-label">Date:</td><td class="p-val">${assessment ? assessment.assessedDate : ""}</td></tr>
    </table>
    <p class="p-scale-legend"><b>Performance level/ Scale:</b> 1 = Needs to develop &nbsp; 2 = Developing &nbsp; 3 = Developed</p>
    ${domainsHtml}
    <div class="p-comments">
      <b>Assessor's Comments:</b>
      <div class="p-comments-box">${escapeHtml(assessment?.comments || "")}</div>
    </div>
    <div class="p-final">
      <b>Final Assessment:</b> ${escapeHtml(assessment?.finalLevel || "")}
    </div>
    <table class="p-sign">
      <tr><td>Name of the Assessor: ${escapeHtml(u.teacherName || u.displayName || "")}</td></tr>
      <tr><td>Signatures: ______________________________ &nbsp;&nbsp; Date: ______________</td></tr>
    </table>
  </div>`;
}

async function printSingleStudent(studentId) {
  const w = openPrintWindowStart();
  const student = await DB.get("students", studentId);
  if (!student) { if (w) w.close(); return; }
  const assessments = await DB.all("assessments");
  const assessment = assessments.find(a => a.studentId === studentId);
  const html = await buildStudentPrintHTML(student, assessment);
  openPrintWindowFinish(w, html);
}

async function printSelectedStudents() {
  const ids = getSelectedStudentIds();
  if (!ids.length) return alert("Select at least one student to print.");
  const w = openPrintWindowStart();
  await printMultiple(ids, w);
}

async function printWholeClass(className) {
  const w = openPrintWindowStart();
  const students = (await DB.all("students")).filter(s => !s.deleted && s.className === className);
  await printMultiple(students.map(s => s.id), w);
}

async function printWholeSchool() {
  const w = openPrintWindowStart();
  const students = (await DB.all("students")).filter(s => !s.deleted);
  await printMultiple(students.map(s => s.id), w);
}

async function printMultiple(ids, existingWindow) {
  const w = existingWindow !== undefined ? existingWindow : openPrintWindowStart();
  const assessments = await DB.all("assessments");
  let html = "";
  for (const id of ids) {
    const student = await DB.get("students", id);
    if (!student) continue;
    const assessment = assessments.find(a => a.studentId === id);
    html += await buildStudentPrintHTML(student, assessment) + `<div class="page-break"></div>`;
  }
  openPrintWindowFinish(w, html);
}

function openPrintWindow(bodyHtml, cssHref = "css/print.css") {
  const w = window.open("", "_blank");
  w.document.write(`<!DOCTYPE html><html><head><title>ELDS Print</title>
    <link rel="stylesheet" href="${cssHref}"></head>
    <body>${bodyHtml}</body></html>`);
  w.document.close();
  w.onload = () => setTimeout(() => w.print(), 300);
}

// ---- Mobile-safe print window helpers ----
// On mobile browsers (iOS Safari, many Android browsers), window.open()
// only succeeds when it happens synchronously inside the click handler.
// The functions above used to call window.open() only AFTER several
// "await DB..." calls had already run, which loses that user-gesture
// context and gets silently blocked on phones (this was the "print
// doesn't work on mobile" issue). The fix: open the window immediately
// (before any await) with a loading placeholder, then fill it in once
// the data is ready.
function openPrintWindowStart() {
  const w = window.open("", "_blank");
  if (w) {
    w.document.write(`<!DOCTYPE html><html><head><title>ELDS Print</title></head>
      <body style="font-family:sans-serif;padding:24px;color:#556;text-align:center;">
        <p>Preparing print preview…</p>
      </body></html>`);
    w.document.close();
  }
  return w;
}

function openPrintWindowFinish(w, bodyHtml, cssHref = "css/print.css") {
  if (!w || w.closed) {
    alert("Your browser blocked the print window. Please allow pop-ups for this site and try again.");
    return;
  }
  w.document.open();
  w.document.write(`<!DOCTYPE html><html><head><title>ELDS Print</title>
    <link rel="stylesheet" href="${cssHref}"></head>
    <body>${bodyHtml}</body></html>`);
  w.document.close();
  w.onload = () => setTimeout(() => w.print(), 300);
}

/* ============================================================
   STUDENT PROFILE PRINT (separate from the assessment checklist)
   Auto-generates its field list from whatever is on the student
   record — current or future fields — no manual field mapping.
   ============================================================ */

// Nicer labels for known fields; anything not listed here still
// prints automatically using a humanized version of its key.
const STUDENT_PROFILE_LABELS = {
  bFormNumber: "B-Form Number",
  regNo: "General Registration Number",
  rollNo: "Roll Number",
  fatherName: "Father's Name",
  fatherCnic: "Father's CNIC",
  gender: "Gender",
  dob: "Date of Birth",
  ageGroup: "Checklist Category (Age Group)",
  className: "Class",
  section: "Section",
  district: "District",
  village: "Village / Area",
  parentMobile: "Parent Mobile Number",
  address: "Address",
  bloodGroup: "Blood Group",
  medicalNotes: "Medical Notes"
};

// Fields that never belong on a printed profile (internal bookkeeping,
// plus Medical Notes which is intentionally excluded from the printed
// profile per school policy). Blood Group IS shown on the profile.
const STUDENT_PROFILE_EXCLUDE = ["id", "photo", "deleted", "deletedAt", "createdAt", "updatedAt", "ageOverride", "name", "remarks", "medicalNotes"];

function humanizeFieldKey(key) {
  const spaced = key.replace(/([A-Z])/g, " $1");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function labelForStudentField(key) {
  return STUDENT_PROFILE_LABELS[key] || humanizeFieldKey(key);
}

function formatStudentFieldValue(key, value) {
  if (key === "gender") return value === "M" ? "Boy" : value === "F" ? "Girl" : "";
  if (key === "ageGroup") return value ? `${value} Years${value >= 5 ? " & up" : ""}` : "";
  return value;
}

function buildStudentProfileHTML(student) {
  const u = App.currentUser || {};
  const age = calcExactAge(student.dob);
  const schoolName = u.school || "Government Boys High School Pallu Shah";
  const logoSrc = u.schoolLogo || "icons/icon-192.png";

  // Auto-enumerate every field on the student record — current or future —
  // without needing to hand-list them here.
  const fieldsHtml = Object.keys(student)
    .filter(k => !STUDENT_PROFILE_EXCLUDE.includes(k))
    .map(k => {
      const raw = formatStudentFieldValue(k, student[k]);
      const has = raw !== undefined && raw !== null && String(raw).trim() !== "";
      return `<div class="pf-field">
        <div class="pf-field-label">${labelForStudentField(k)}:</div>
        <div class="pf-field-value ${has ? "" : "empty"}">${has ? escapeHtml(String(raw)) : "—"}</div>
      </div>`;
    }).join("");

  return `
  <div class="profile-page">
    <div class="pf-letterhead">
      <img class="pf-logo" src="${logoSrc}" alt="School Logo">
      <div class="pf-letterhead-text">
        <p class="pf-school-name">${escapeHtml(schoolName)}</p>
        <p class="pf-emis">EMIS Code: ${escapeHtml(u.schoolEmisCode || "—")}</p>
        <p class="pf-doc-title">Student Profile Record</p>
      </div>
    </div>

    <div class="pf-student-head">
      ${student.photo
        ? `<img class="pf-photo" src="${student.photo}" alt="Student photo">`
        : `<div class="pf-photo-placeholder">${(student.name || "?")[0]}</div>`}
      <div>
        <p class="pf-student-name">${escapeHtml(student.name)}</p>
        <p class="pf-student-sub">${student.gender === "M" ? "Boy" : "Girl"} &middot; Age: ${formatAge(age)} &middot; ${escapeHtml(student.className || "Class N/A")}</p>
      </div>
    </div>

    <div class="pf-section-title">Student Information</div>
    <div class="pf-grid">${fieldsHtml}</div>

    <div class="pf-section-title">Remarks</div>
    <div class="pf-remarks-box">${escapeHtml(student.remarks || "")}</div>

    <div class="pf-footer">
      <div>Printed: ${new Date().toLocaleDateString()}</div>
      <div class="pf-sign-block"><div class="pf-sign-line">Teacher / Assessor Signature</div></div>
    </div>
  </div>`;
}

async function printSingleStudentProfile(studentId) {
  const w = openPrintWindowStart();
  const student = await DB.get("students", studentId);
  if (!student) { if (w) w.close(); return; }
  openPrintWindowFinish(w, buildStudentProfileHTML(student), "css/profile-print.css");
}

async function printSelectedStudentProfiles() {
  const ids = getSelectedStudentIds();
  if (!ids.length) return alert("Select at least one student to print.");
  const w = openPrintWindowStart();
  await printBulkStudentProfiles(ids, w);
}

async function printAllStudentProfiles() {
  const w = openPrintWindowStart();
  const students = (await DB.all("students")).filter(s => !s.deleted);
  await printBulkStudentProfiles(students.map(s => s.id), w);
}

async function printBulkStudentProfiles(ids, existingWindow) {
  const w = existingWindow !== undefined ? existingWindow : openPrintWindowStart();
  let html = "";
  for (const id of ids) {
    const student = await DB.get("students", id);
    if (!student) continue;
    html += buildStudentProfileHTML(student);
  }
  openPrintWindowFinish(w, html, "css/profile-print.css");
}

/* ============================================================
   ECCE KIT INVENTORY PRINT
   A4, grouped by learning corner, repeating table headers,
   duplex-friendly, clear pictures, no cut-off rows.
   ============================================================ */

function kpThumb(item) {
  return item.picture
    ? `<img src="${item.picture}" class="kp-thumb" alt="${escapeHtml(item.name)}">`
    : `<div class="kp-thumb kp-thumb-placeholder">—</div>`;
}

async function buildEcceKitPrintHTML() {
  const u = App.currentUser || {};
  let items = await DB.all("ecceKit");
  items.sort((a, b) => (a.sr || 0) - (b.sr || 0));

  const groups = [];
  const groupIndex = {};
  items.forEach(item => {
    const key = item.corner || "(No Corner Assigned)";
    if (!(key in groupIndex)) {
      groupIndex[key] = groups.length;
      groups.push({ corner: key, items: [] });
    }
    groups[groupIndex[key]].items.push(item);
  });

  const totalReq = items.reduce((s, i) => s + (Number(i.reqQty) || 0), 0);
  const totalRecv = items.reduce((s, i) => s + (Number(i.recvQty) || 0), 0);
  const totalUsed = items.reduce((s, i) => s + (Number(i.usedQty) || 0), 0);
  const totalBal = items.reduce((s, i) => s + ecceBalance(i), 0);

  const groupsHtml = groups.map(g => `
    <div class="kp-domain">
      <div class="kp-domain-title">${escapeHtml(g.corner)}</div>
      <table class="kp-table">
        <thead>
          <tr>
            <th class="kp-col-sr">Sr.</th>
            <th class="kp-col-pic">Picture</th>
            <th class="kp-col-name">Item Name</th>
            <th class="kp-col-desc">Description / Specification</th>
            <th class="kp-col-num">Unit</th>
            <th class="kp-col-num">Req.</th>
            <th class="kp-col-num">Recv.</th>
            <th class="kp-col-num">Used</th>
            <th class="kp-col-num">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${g.items.map(item => `
            <tr>
              <td class="kp-col-sr">${item.sr}</td>
              <td class="kp-col-pic">${kpThumb(item)}</td>
              <td class="kp-col-name">${escapeHtml(item.name)}</td>
              <td class="kp-col-desc">${escapeHtml(item.desc)}</td>
              <td class="kp-col-num">${escapeHtml(item.unit)}</td>
              <td class="kp-col-num">${Number(item.reqQty) || 0}</td>
              <td class="kp-col-num">${Number(item.recvQty) || 0}</td>
              <td class="kp-col-num">${Number(item.usedQty) || 0}</td>
              <td class="kp-col-num kp-balance">${ecceBalance(item)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`).join("");

  return `
  <div class="kp-page">
    <div class="kp-header">
      <h1>ECCE Kit Inventory</h1>
      <h2>${escapeHtml(u.school || "Government School")}</h2>
    </div>
    <table class="kp-info">
      <tr><td class="kp-label">School:</td><td class="kp-val">${escapeHtml(u.school || "")}</td>
          <td class="kp-label">EMIS Code:</td><td class="kp-val">${escapeHtml(u.schoolEmisCode || "")}</td></tr>
      <tr><td class="kp-label">Teacher:</td><td class="kp-val">${escapeHtml(u.teacherName || u.displayName || "")}</td>
          <td class="kp-label">Date Printed:</td><td class="kp-val">${new Date().toLocaleDateString()}</td></tr>
    </table>
    <table class="kp-summary-table">
      <tr>
        <td>Total Items<br><b>${items.length}</b></td>
        <td>Total Required<br><b>${totalReq}</b></td>
        <td>Total Received<br><b>${totalRecv}</b></td>
        <td>Total Used<br><b>${totalUsed}</b></td>
        <td>Total Balance<br><b>${totalBal}</b></td>
      </tr>
    </table>
    ${groupsHtml}
    <table class="kp-sign">
      <tr><td>Prepared by: ______________________________</td><td>Signature: ______________________________</td></tr>
    </table>
  </div>`;
}

async function printEcceKit() {
  const w = openPrintWindowStart();
  const html = await buildEcceKitPrintHTML();
  openPrintWindowFinish(w, html, "css/ecce-print.css");
}

/* ============================================================
   ECCE TIMETABLE PRINT — A4 Landscape only (per policy; the
   Student Profile print above stays portrait and is untouched).
   ============================================================ */

function formatTimetableTime(t) {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12; if (h === 0) h = 12;
  return `${h}:${mStr} ${suffix}`;
}

async function buildTimetablePrintHTML() {
  const u = App.currentUser || {};
  const periods = await getEcceTimetable();
  const schoolName = u.school || "Government Boys High School Pallu Shah";
  const logoSrc = u.schoolLogo || "icons/icon-192.png";

  const rowsHtml = periods.map(p => `
    <tr>
      <td class="tp-period">${p.period}</td>
      <td class="tp-activity">${escapeHtml(p.activity)}</td>
      <td class="tp-time">${formatTimetableTime(p.from)}</td>
      <td class="tp-time">${formatTimetableTime(p.to)}</td>
    </tr>`).join("");

  return `
  <div class="tt-page">
    <div class="tp-letterhead">
      <img class="tp-logo" src="${logoSrc}" alt="School Logo">
      <div class="tp-letterhead-text">
        <p class="tp-school-name">${escapeHtml(schoolName)}</p>
        <p class="tp-emis">EMIS Code: ${escapeHtml(u.schoolEmisCode || "—")}</p>
        <p class="tp-doc-title">ECCE Daily Timetable</p>
      </div>
    </div>
    <table class="tp-table">
      <thead>
        <tr><th>Period No.</th><th>Daily Routine</th><th>From</th><th>To</th></tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="tp-footer">
      <div>Printed: ${new Date().toLocaleDateString()}</div>
      <div class="tp-sign-block">Signature of Head Teacher: ______________________________</div>
    </div>
  </div>`;
}

async function printTimetable() {
  const w = openPrintWindowStart();
  const html = await buildTimetablePrintHTML();
  openPrintWindowFinish(w, html, "css/timetable-print.css");
}
