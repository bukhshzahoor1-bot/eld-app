/* ============================================================
   ASSESSMENT ENTRY
   ============================================================ */

let _assessCurrentStudent = null;
let _assessCurrentData = null;

function emptyAssessment(studentId, ageGroup) {
  return {
    id: uid("asm"),
    studentId,
    ageGroup,
    scores: {},        // indicatorId -> 1|2|3
    comments: "",
    commentsAuto: true,
    finalLevel: "",
    finalLevelAuto: true,
    status: "pending",
    assessorName: "",
    assessedDate: new Date().toISOString().slice(0, 10),
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function renderAssessmentEntry(studentId) {
  const container = document.getElementById("assessmentContainer");
  if (!studentId) {
    container.innerHTML = `<div class="empty-state">
      <p>Select a student from the <a href="#" onclick="navigateTo('students')">Students</a> list to begin an assessment,
      or pick one below.</p>
      <div id="assessQuickPicker"></div>
    </div>`;
    const students = (await DB.all("students")).filter(s => !s.deleted);
    document.getElementById("assessQuickPicker").innerHTML = `
      <select id="quickPickStudent" class="input" onchange="navigateTo('assessment', this.value)">
        <option value="">-- Select a student --</option>
        ${students.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${s.ageGroup}y)</option>`).join("")}
      </select>`;
    return;
  }

  const student = await DB.get("students", studentId);
  if (!student) { container.innerHTML = "<p>Student not found.</p>"; return; }
  _assessCurrentStudent = student;

  const all = await DB.all("assessments");
  let record = all.find(a => a.studentId === studentId);
  if (!record) record = emptyAssessment(studentId, student.ageGroup);
  _assessCurrentData = record;

  const age = calcExactAge(student.dob);
  const checklist = ELDS_CHECKLISTS[record.ageGroup] || ELDS_CHECKLISTS[3];

  let html = `
    <div class="assess-header card">
      <div class="assess-student">
        ${student.photo ? `<img src="${student.photo}" class="thumb-lg">` : `<div class="thumb-lg placeholder">${(student.name||"?")[0]}</div>`}
        <div>
          <h2>${escapeHtml(student.name)}</h2>
          <p class="muted">${escapeHtml(student.bFormNumber||"-")} &middot; ${student.gender==='M'?'Boy':'Girl'} &middot; Age: ${formatAge(age)}</p>
        </div>
      </div>
      <div class="assess-controls">
        <label>Checklist Category
          <select id="checklistOverride" class="input" onchange="switchChecklistOverride(this.value)">
            <option value="3" ${record.ageGroup==3?'selected':''}>3 Years</option>
            <option value="4" ${record.ageGroup==4?'selected':''}>4 Years</option>
            <option value="5" ${record.ageGroup==5?'selected':''}>5 Years (covers 5+ years)</option>
          </select>
        </label>
        <span class="badge">${record.status === 'completed' ? 'Completed' : 'In progress'}</span>
      </div>
    </div>
    <div id="assessProgressBar" class="progress-bar"><div class="progress-fill" id="assessProgressFill"></div></div>
    <p id="assessProgressText" class="muted small"></p>
  `;

  checklist.domains.forEach(domain => {
    html += `<div class="domain-block card">
      <h3 class="domain-title">${domain.title}</h3>
      ${domain.standard ? `<p class="standard-text">${domain.standard}</p>` : ""}
      ${domain.subdomains.map(sd => `
        <div class="subdomain-block">
          ${sd.title !== "Indicators" ? `<h4 class="subdomain-title">${sd.title}</h4>` : ""}
          ${sd.standard ? `<p class="standard-text"><b>Standard:</b> ${sd.standard}</p>` : ""}
          <table class="assess-table">
            <thead><tr><th class="idx-col">#</th><th>Indicator</th><th colspan="3">Performance Level</th></tr></thead>
            <tbody>
              ${sd.items.map(([code, text]) => `
                <tr>
                  <td class="idx-col">${code}</td>
                  <td>${escapeHtml(text)}</td>
                  <td colspan="3">
                    <div class="scale-group" data-code="${code}">
                      ${ELDS_SCALE.map(sc => `
                        <button type="button" class="scale-btn ${record.scores[code]===sc.value?'active lvl'+sc.value:''}"
                          data-code="${code}" data-val="${sc.value}" onclick="setScore('${code}', ${sc.value})">
                          ${sc.value}
                        </button>`).join("")}
                    </div>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>`).join("")}
      <div class="domain-total" id="total-${domain.id}"></div>
    </div>`;
  });

  html += `
    <div class="card">
      <label>Assessor's Comments <span class="muted small">(auto-written from the scores below — you can edit it anytime)</span>
        <textarea id="assessComments" class="input" rows="4" oninput="_assessCurrentData.commentsAuto=false;">${escapeHtml(record.comments || "")}</textarea>
      </label>
      <button type="button" class="btn btn-small" onclick="regenerateAutoComments()">↻ Re-generate from scores</button>
      <div class="grid-2">
        <label>Assessor Name <span class="muted small">(from Settings — read-only)</span>
          <input type="text" id="assessAssessorName" class="input" value="${escapeHtml((App.currentUser && App.currentUser.teacherName) || App.currentUser.displayName || "")}" readonly disabled>
        </label>
        <label>Assessment Date
          <input type="date" id="assessDate" class="input" value="${record.assessedDate}">
        </label>
      </div>
      <div class="final-result" id="finalResultBox"></div>
      <div class="btn-row">
        <button class="btn btn-secondary" onclick="printSingleStudent('${student.id}')">🖨️ Print This Checklist</button>
        <button class="btn btn-primary" onclick="saveAssessment()">💾 Save Assessment</button>
      </div>
    </div>
  `;

  container.innerHTML = html;
  updateAssessmentTotals();
}

async function switchChecklistOverride(newGroup) {
  newGroup = parseInt(newGroup, 10);
  if (!confirm("Switching the checklist category will keep your scores for matching indicator codes only. Continue?")) {
    renderAssessmentEntry(_assessCurrentStudent.id);
    return;
  }
  _assessCurrentData.ageGroup = newGroup;
  _assessCurrentStudent.ageGroup = newGroup;
  _assessCurrentStudent.ageOverride = true;
  await DB.put("students", _assessCurrentStudent);
  renderAssessmentEntry(_assessCurrentStudent.id);
}

function setScore(code, val) {
  _assessCurrentData.scores[code] = val;
  document.querySelectorAll(`.scale-btn[data-code="${cssEscape(code)}"]`).forEach(btn => {
    const v = parseInt(btn.dataset.val, 10);
    btn.classList.toggle("active", v === val);
    btn.classList.toggle("lvl1", v === val && val === 1);
    btn.classList.toggle("lvl2", v === val && val === 2);
    btn.classList.toggle("lvl3", v === val && val === 3);
  });
  updateAssessmentTotals();
}

function cssEscape(s) { return s.replace(/\./g, "\\."); }

function updateAssessmentTotals() {
  const checklist = ELDS_CHECKLISTS[_assessCurrentData.ageGroup];
  const scores = _assessCurrentData.scores;
  let totalItems = 0, scoredItems = 0, sum = 0, maxSum = 0;
  const domainSummaries = [];

  checklist.domains.forEach(domain => {
    let dSum = 0, dMax = 0, dCount = 0;
    let developed = 0, developing = 0, needsToDevelop = 0, dScored = 0;
    domain.subdomains.forEach(sd => sd.items.forEach(([code]) => {
      totalItems++; dCount++; dMax += 3;
      if (scores[code]) {
        scoredItems++; dSum += scores[code]; sum += scores[code]; dScored++;
        if (scores[code] === 3) developed++;
        else if (scores[code] === 2) developing++;
        else needsToDevelop++;
      }
    }));
    maxSum += dMax;
    const box = document.getElementById("total-" + domain.id);
    if (box) box.textContent = `Domain Total: ${dSum} / ${dMax}  (${dCount} indicators)`;
    domainSummaries.push({ title: domain.title.replace(/^Domain:?\s*\d*:?\s*/i, ""), dScored, developed, developing, needsToDevelop });
  });

  if (_assessCurrentData.commentsAuto !== false) {
    _assessCurrentData.comments = generateAutoComments(domainSummaries, scoredItems);
    const box = document.getElementById("assessComments");
    if (box) box.value = _assessCurrentData.comments;
  }

  const pct = totalItems ? Math.round((scoredItems / totalItems) * 100) : 0;
  const scorePct = maxSum ? Math.round((sum / maxSum) * 100) : 0;

  document.getElementById("assessProgressFill").style.width = pct + "%";
  document.getElementById("assessProgressText").textContent =
    `Completion: ${pct}% (${scoredItems}/${totalItems} indicators assessed)`;

  const level = performanceLevel(scorePct);
  document.getElementById("finalResultBox").innerHTML = `
    <div class="final-grid">
      <div><span class="muted">Overall Total</span><br><b>${sum} / ${maxSum}</b></div>
      <div><span class="muted">Percentage</span><br><b>${scorePct}%</b></div>
      <div><span class="muted">Final Assessment</span><br>
        <select id="finalLevelSelect" class="input" onchange="_assessCurrentData.finalLevelAuto=false;">
          ${["Outstanding","Excellent","Very Good","Good","Developing","Needs Support"].map(l =>
            `<option value="${l}" ${l===level?'selected':''}>${l}</option>`).join("")}
        </select>
      </div>
    </div>`;
  if (_assessCurrentData.finalLevelAuto !== false) _assessCurrentData.finalLevel = level;
}

function generateAutoComments(domainSummaries, totalScored) {
  if (!totalScored) return "";
  const childName = (_assessCurrentStudent && _assessCurrentStudent.name) || "The child";

  // Opening line: driven entirely by THIS student's own tick totals.
  let developedAll = 0, developingAll = 0, needsAll = 0;
  domainSummaries.forEach(d => { developedAll += d.developed; developingAll += d.developing; needsAll += d.needsToDevelop; });
  const opening = `Based on ${totalScored} indicator${totalScored > 1 ? "s" : ""} assessed, ${childName} scored Developed on ${developedAll}, Developing on ${developingAll}, and Needs to Develop on ${needsAll}.`;

  // Per-domain line: wording varies with that domain's own ratio, so two
  // students with different ticks read as genuinely different, not a template.
  const domainLines = domainSummaries
    .filter(d => d.dScored > 0)
    .map(d => {
      const ratio = d.developed / d.dScored;
      let tone;
      if (ratio >= 0.8) tone = "performs strongly overall:";
      else if (ratio >= 0.5) tone = "is progressing well overall:";
      else if (d.developing >= d.needsToDevelop) tone = "is steadily developing:";
      else tone = "needs continued support:";

      const bits = [];
      if (d.developed) bits.push(`${d.developed} developed`);
      if (d.developing) bits.push(`${d.developing} developing`);
      if (d.needsToDevelop) bits.push(`${d.needsToDevelop} needing development`);

      return `In ${d.title}, ${childName} ${tone} ${bits.join(", ")}.`;
    });

  return [opening, ...domainLines].join(" ");
}

function regenerateAutoComments() {
  _assessCurrentData.commentsAuto = true;
  updateAssessmentTotals();
}

function performanceLevel(pct) {
  if (pct >= 95) return "Outstanding";
  if (pct >= 85) return "Excellent";
  if (pct >= 70) return "Very Good";
  if (pct >= 55) return "Good";
  if (pct >= 35) return "Developing";
  return "Needs Support";
}

async function saveAssessment() {
  const d = _assessCurrentData;
  d.comments = document.getElementById("assessComments").value;
  d.assessorName = (App.currentUser && App.currentUser.teacherName) || App.currentUser.displayName || "";
  d.assessedDate = document.getElementById("assessDate").value;
  const sel = document.getElementById("finalLevelSelect");
  if (sel) d.finalLevel = sel.value;

  const checklist = ELDS_CHECKLISTS[d.ageGroup];
  let total = 0, scored = 0;
  checklist.domains.forEach(dom => dom.subdomains.forEach(sd => sd.items.forEach(([code]) => {
    total++; if (d.scores[code]) scored++;
  })));
  d.status = scored === total ? "completed" : "pending";
  d.updatedAt = Date.now();

  await DB.put("assessments", d);
  alert("Assessment saved.");
  renderDashboard();
  renderStudentsList();
}
