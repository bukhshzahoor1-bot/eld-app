/* ============================================================
   ECCE DAILY TIMETABLE
   Stored in the existing "settings" IndexedDB store under the
   key "ecceTimetable" — no new database store required.
   ============================================================ */

const DEFAULT_ECCE_TIMETABLE = [
  { period: 1, activity: "Dua / National Anthem",        from: "08:00", to: "08:15" },
  { period: 2, activity: "Greeting Circle",               from: "08:15", to: "08:30" },
  { period: 3, activity: "Group Work Time",                from: "08:30", to: "09:10" },
  { period: 4, activity: "Outside Time",                   from: "09:10", to: "09:40" },
  { period: 5, activity: "Snack Time",                     from: "09:40", to: "10:10" },
  { period: 6, activity: "Plan-Work-Clean-Up-Review",      from: "10:10", to: "11:10" },
  { period: 7, activity: "Story and Rhymes Time",          from: "11:10", to: "11:30" }
];

async function getEcceTimetable() {
  const rec = await DB.get("settings", "ecceTimetable");
  if (rec && Array.isArray(rec.periods) && rec.periods.length) return rec.periods;
  // First run: seed the default timetable so it's pre-filled automatically.
  await DB.put("settings", { key: "ecceTimetable", periods: DEFAULT_ECCE_TIMETABLE });
  return DEFAULT_ECCE_TIMETABLE;
}

async function renderTimetable() {
  const periods = await getEcceTimetable();
  const tbody = document.getElementById("timetableTableBody");
  if (!tbody) return;
  tbody.innerHTML = periods.map((p, i) => `
    <tr data-row="${i}">
      <td class="tt-period-cell">${p.period}</td>
      <td><input type="text" class="input tt-activity" value="${escapeHtml(p.activity)}"></td>
      <td><input type="time" class="input tt-from" value="${p.from}"></td>
      <td><input type="time" class="input tt-to" value="${p.to}"></td>
    </tr>`).join("");
}

async function saveTimetable() {
  const rows = document.querySelectorAll("#timetableTableBody tr");
  const periods = Array.from(rows).map((row, i) => ({
    period: i + 1,
    activity: row.querySelector(".tt-activity").value,
    from: row.querySelector(".tt-from").value,
    to: row.querySelector(".tt-to").value
  }));
  await DB.put("settings", { key: "ecceTimetable", periods });
  alert("Timetable saved.");
}
