/* ============================================================
   ECCE KIT INVENTORY MANAGEMENT
   Store: "ecceKit" (IndexedDB, added in db.js v2)
   Every field is editable except Balance, which is always
   computed as max(0, Received − Used) and never stored as an
   independent editable value.
   ============================================================ */

let _kitPhotoTimers = {};   // debounce timers per item+field
let _kitEditingCorner = ""; // remembers last used corner filter across renders

function emptyEcceKitItem(overrides) {
  return Object.assign({
    id: uid("kit"),
    sr: 0,
    corner: "",
    name: "",
    desc: "",
    unit: "",
    reqQty: 0,
    recvQty: 0,
    usedQty: 0,
    picture: null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }, overrides || {});
}

/* ---------- SEED FROM MASTER LIST (first run only) ---------- */

async function seedEcceKitIfEmpty() {
  const existing = await DB.all("ecceKit");
  if (existing.length) return;
  if (typeof ECCE_KIT_DEFAULT_ITEMS === "undefined") return;
  for (const d of ECCE_KIT_DEFAULT_ITEMS) {
    await DB.put("ecceKit", emptyEcceKitItem({
      sr: d.sr, corner: d.corner, name: d.name, desc: d.desc,
      unit: d.unit, reqQty: d.qty, recvQty: 0, usedQty: 0
    }));
  }
}

// Safe "repair" helper: adds back any master-list items whose Sr No.
// is currently missing from the store (e.g. accidentally deleted),
// WITHOUT touching or overwriting any existing item's data.
async function restoreMissingEcceKitItems() {
  if (typeof ECCE_KIT_DEFAULT_ITEMS === "undefined") return;
  const existing = await DB.all("ecceKit");
  const existingSr = new Set(existing.map(i => i.sr));
  let added = 0;
  for (const d of ECCE_KIT_DEFAULT_ITEMS) {
    if (existingSr.has(d.sr)) continue;
    await DB.put("ecceKit", emptyEcceKitItem({
      sr: d.sr, corner: d.corner, name: d.name, desc: d.desc,
      unit: d.unit, reqQty: d.qty, recvQty: 0, usedQty: 0
    }));
    added++;
  }
  renderEcceKitList();
  alert(added ? `Restored ${added} missing item(s) from the master list.` : "Nothing missing — all master list items are present.");
}

function ecceBalance(item) {
  const bal = (Number(item.recvQty) || 0) - (Number(item.usedQty) || 0);
  return bal > 0 ? bal : 0;
}

/* ---------- LIST VIEW ---------- */

async function renderEcceKitList() {
  await seedEcceKitIfEmpty();

  const search = document.getElementById("kitSearch")?.value?.toLowerCase() || "";
  const filterCorner = document.getElementById("kitFilterCorner")?.value || "";

  let items = await DB.all("ecceKit");
  items.sort((a, b) => (a.sr || 0) - (b.sr || 0));

  // populate corner filter dropdown (once per render, preserving selection)
  const cornerSelect = document.getElementById("kitFilterCorner");
  if (cornerSelect) {
    const corners = [...new Set(items.map(i => i.corner).filter(Boolean))];
    const prevVal = filterCorner;
    cornerSelect.innerHTML = `<option value="">All Corners</option>` +
      corners.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    cornerSelect.value = prevVal;
  }

  let filtered = items;
  if (search) {
    filtered = filtered.filter(i =>
      (i.name || "").toLowerCase().includes(search) ||
      (i.corner || "").toLowerCase().includes(search) ||
      (i.desc || "").toLowerCase().includes(search)
    );
  }
  if (filterCorner) filtered = filtered.filter(i => i.corner === filterCorner);

  // summary (based on ALL items, not just filtered view)
  const totalReq = items.reduce((s, i) => s + (Number(i.reqQty) || 0), 0);
  const totalRecv = items.reduce((s, i) => s + (Number(i.recvQty) || 0), 0);
  const totalUsed = items.reduce((s, i) => s + (Number(i.usedQty) || 0), 0);
  const totalBal = items.reduce((s, i) => s + ecceBalance(i), 0);
  const summaryEl = document.getElementById("kitSummary");
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="stat-card"><div class="stat-value">${items.length}</div><div class="stat-label">Total Items</div></div>
      <div class="stat-card"><div class="stat-value">${totalReq}</div><div class="stat-label">Required</div></div>
      <div class="stat-card"><div class="stat-value">${totalRecv}</div><div class="stat-label">Received</div></div>
      <div class="stat-card"><div class="stat-value">${totalUsed}</div><div class="stat-label">Used</div></div>
      <div class="stat-card"><div class="stat-value">${totalBal}</div><div class="stat-label">Balance</div></div>
    `;
  }

  const wrap = document.getElementById("kitListWrap");
  if (!wrap) return;

  if (!filtered.length) {
    wrap.innerHTML = `<div class="empty-state">No ECCE Kit items found.</div>`;
    return;
  }

  // group by corner, preserving first-seen order
  const groups = [];
  const groupIndex = {};
  filtered.forEach(item => {
    const key = item.corner || "(No Corner Assigned)";
    if (!(key in groupIndex)) {
      groupIndex[key] = groups.length;
      groups.push({ corner: key, items: [] });
    }
    groups[groupIndex[key]].items.push(item);
  });

  wrap.innerHTML = groups.map(g => `
    <div class="kit-corner-group">
      <div class="kit-corner-title">${escapeHtml(g.corner)} <span class="muted small">(${g.items.length} item${g.items.length === 1 ? "" : "s"})</span></div>
      <div class="kit-item-grid">
        ${g.items.map(item => renderKitItemCard(item)).join("")}
      </div>
    </div>
  `).join("");
}

function renderKitItemCard(item) {
  const bal = ecceBalance(item);
  return `
  <div class="kit-card" data-id="${item.id}">
    <div class="kit-card-top">
      <div class="kit-photo-box">
        ${item.picture
          ? `<img src="${item.picture}" class="kit-photo" alt="${escapeHtml(item.name)}">`
          : `<div class="kit-photo-placeholder">📦</div>`}
        <div class="kit-photo-actions">
          <label class="btn btn-small" style="cursor:pointer;">📷
            <input type="file" accept="image/*" style="display:none" onchange="kitPictureSelected('${item.id}', this)">
          </label>
          <button type="button" class="btn btn-small" onclick="kitPictureRemove('${item.id}')" title="Remove picture">✖</button>
        </div>
      </div>
      <div class="kit-sr-badge">
        Sr. No
        <input type="number" class="input kit-input-sr" value="${item.sr}" min="0"
          onchange="kitFieldChange('${item.id}','sr',this.value,'number')">
      </div>
    </div>

    <label class="kit-label">Corner
      <input type="text" class="input" value="${escapeHtml(item.corner)}"
        onchange="kitFieldChange('${item.id}','corner',this.value)">
    </label>

    <label class="kit-label">Item Name
      <input type="text" class="input" value="${escapeHtml(item.name)}"
        onchange="kitFieldChange('${item.id}','name',this.value)">
    </label>

    <label class="kit-label">Description / Specification
      <textarea class="input kit-desc" onchange="kitFieldChange('${item.id}','desc',this.value)">${escapeHtml(item.desc)}</textarea>
    </label>

    <div class="kit-qty-grid">
      <label class="kit-label">Required
        <input type="number" class="input" value="${item.reqQty}" min="0"
          oninput="kitQtyLiveUpdate('${item.id}', this)"
          onchange="kitFieldChange('${item.id}','reqQty',this.value,'number')" data-field="reqQty">
      </label>
      <label class="kit-label">Received
        <input type="number" class="input" value="${item.recvQty}" min="0"
          oninput="kitQtyLiveUpdate('${item.id}', this)"
          onchange="kitFieldChange('${item.id}','recvQty',this.value,'number')" data-field="recvQty">
      </label>
      <label class="kit-label">Used
        <input type="number" class="input" value="${item.usedQty}" min="0"
          oninput="kitQtyLiveUpdate('${item.id}', this)"
          onchange="kitFieldChange('${item.id}','usedQty',this.value,'number')" data-field="usedQty">
      </label>
      <label class="kit-label">Unit
        <input type="text" class="input" value="${escapeHtml(item.unit)}"
          onchange="kitFieldChange('${item.id}','unit',this.value)">
      </label>
    </div>

    <div class="kit-balance-row">
      <span>Balance (auto)</span>
      <span class="badge badge-green kit-balance-val" data-id="${item.id}">${bal}</span>
    </div>

    <div class="kit-card-footer">
      <button type="button" class="btn btn-small btn-danger" onclick="deleteEcceKitItem('${item.id}')">🗑️ Delete Item</button>
    </div>
  </div>`;
}

/* ---------- LIVE BALANCE (before DB write settles) ---------- */

function kitQtyLiveUpdate(id, inputEl) {
  const card = inputEl.closest(".kit-card");
  if (!card) return;
  const recvEl = card.querySelector('input[data-field="recvQty"]');
  const usedEl = card.querySelector('input[data-field="usedQty"]');
  const recv = Number(recvEl?.value) || 0;
  const used = Number(usedEl?.value) || 0;
  const bal = Math.max(0, recv - used);
  const balEl = card.querySelector(".kit-balance-val");
  if (balEl) balEl.textContent = bal;
}

/* ---------- FIELD PERSISTENCE ---------- */

async function kitFieldChange(id, field, value, type) {
  const item = await DB.get("ecceKit", id);
  if (!item) return;
  let v = value;
  if (type === "number") {
    v = Math.max(0, parseInt(value, 10) || 0);
  }
  item[field] = v;
  item.updatedAt = Date.now();
  await DB.put("ecceKit", item);
  // keep the visible balance accurate even if the change came via
  // "onchange" (not the live oninput path), and refresh summary totals.
  if (field === "recvQty" || field === "usedQty" || field === "reqQty") {
    renderEcceKitList();
  }
}

/* ---------- PICTURE UPLOAD / REPLACE / REMOVE ---------- */

function kitPictureSelected(id, input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 480;
      let { width, height } = img;
      if (width > height && width > maxDim) { height *= maxDim / width; width = maxDim; }
      else if (height > maxDim) { width *= maxDim / height; height = maxDim; }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      DB.get("ecceKit", id).then(item => {
        if (!item) return;
        item.picture = dataUrl;
        item.updatedAt = Date.now();
        DB.put("ecceKit", item).then(() => renderEcceKitList());
      });
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function kitPictureRemove(id) {
  const item = await DB.get("ecceKit", id);
  if (!item) return;
  item.picture = null;
  item.updatedAt = Date.now();
  await DB.put("ecceKit", item);
  renderEcceKitList();
}

/* ---------- ADD / DELETE ITEM ---------- */

async function addEcceKitItem() {
  const items = await DB.all("ecceKit");
  const nextSr = items.reduce((max, i) => Math.max(max, i.sr || 0), 0) + 1;
  const item = emptyEcceKitItem({ sr: nextSr, corner: _kitEditingCorner || "", name: "New Item" });
  await DB.put("ecceKit", item);
  renderEcceKitList();
}

async function deleteEcceKitItem(id) {
  if (!confirm("Delete this ECCE Kit item? This cannot be undone.")) return;
  await DB.delete("ecceKit", id);
  renderEcceKitList();
}
