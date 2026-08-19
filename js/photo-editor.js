/* ============================================================
   PHOTO EDITOR — move / zoom / crop / set, before a photo is
   saved to a student profile. Pure <canvas> + Pointer Events
   (works with mouse and touch, so it works on mobile too).
   No external libraries, fully offline.
   ============================================================ */

let _peImage = null;
let _peScale = 1;
let _peMinScale = 1;
let _peOffsetX = 0;
let _peOffsetY = 0;
let _peDragging = false;
let _peLastX = 0;
let _peLastY = 0;
let _peOnConfirm = null;
let _peBound = false;

const PE_CANVAS_SIZE = 300; // on-screen crop stage, CSS px (square)
const PE_OUTPUT_SIZE = 480; // final saved photo resolution (square)

function openPhotoEditor(file, onConfirm) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      _peImage = img;
      _peOnConfirm = onConfirm;
      _peMinScale = Math.max(PE_CANVAS_SIZE / img.width, PE_CANVAS_SIZE / img.height);
      _peScale = _peMinScale;
      _peOffsetX = 0;
      _peOffsetY = 0;
      const zoom = document.getElementById("photoEditorZoom");
      if (zoom) zoom.value = 100;
      document.getElementById("photoEditorModal").classList.remove("hidden");
      bindPhotoEditorEvents();
      drawPhotoEditor();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function drawPhotoEditor() {
  const canvas = document.getElementById("photoEditorCanvas");
  if (!canvas || !_peImage) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, PE_CANVAS_SIZE, PE_CANVAS_SIZE);
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, PE_CANVAS_SIZE, PE_CANVAS_SIZE);
  const w = _peImage.width * _peScale;
  const h = _peImage.height * _peScale;
  const x = (PE_CANVAS_SIZE - w) / 2 + _peOffsetX;
  const y = (PE_CANVAS_SIZE - h) / 2 + _peOffsetY;
  ctx.drawImage(_peImage, x, y, w, h);
}

function clampPhotoEditorOffsets() {
  const w = _peImage.width * _peScale;
  const h = _peImage.height * _peScale;
  const maxOffsetX = Math.max(0, (w - PE_CANVAS_SIZE) / 2);
  const maxOffsetY = Math.max(0, (h - PE_CANVAS_SIZE) / 2);
  _peOffsetX = Math.min(maxOffsetX, Math.max(-maxOffsetX, _peOffsetX));
  _peOffsetY = Math.min(maxOffsetY, Math.max(-maxOffsetY, _peOffsetY));
}

function onPhotoEditorZoom(input) {
  const pct = Number(input.value); // 100 - 300 (%)
  _peScale = _peMinScale * (pct / 100);
  clampPhotoEditorOffsets();
  drawPhotoEditor();
}

function bindPhotoEditorEvents() {
  if (_peBound) return;
  _peBound = true;
  const canvas = document.getElementById("photoEditorCanvas");
  if (!canvas) return;

  canvas.style.touchAction = "none";

  canvas.addEventListener("pointerdown", (e) => {
    _peDragging = true;
    _peLastX = e.clientX;
    _peLastY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!_peDragging || !_peImage) return;
    const dx = e.clientX - _peLastX;
    const dy = e.clientY - _peLastY;
    _peLastX = e.clientX;
    _peLastY = e.clientY;
    _peOffsetX += dx;
    _peOffsetY += dy;
    clampPhotoEditorOffsets();
    drawPhotoEditor();
  });
  const stopDrag = () => { _peDragging = false; };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerleave", stopDrag);
}

function confirmPhotoEdit() {
  if (!_peImage) return;
  const out = document.createElement("canvas");
  out.width = PE_OUTPUT_SIZE;
  out.height = PE_OUTPUT_SIZE;
  const octx = out.getContext("2d");
  const factor = PE_OUTPUT_SIZE / PE_CANVAS_SIZE;
  const w = _peImage.width * _peScale * factor;
  const h = _peImage.height * _peScale * factor;
  const x = (PE_OUTPUT_SIZE - w) / 2 + _peOffsetX * factor;
  const y = (PE_OUTPUT_SIZE - h) / 2 + _peOffsetY * factor;
  octx.fillStyle = "#fff";
  octx.fillRect(0, 0, PE_OUTPUT_SIZE, PE_OUTPUT_SIZE);
  octx.drawImage(_peImage, x, y, w, h);
  const dataUrl = out.toDataURL("image/jpeg", 0.85);

  document.getElementById("photoEditorModal").classList.add("hidden");
  const cb = _peOnConfirm;
  _peImage = null;
  _peOnConfirm = null;
  if (cb) cb(dataUrl);
}

function cancelPhotoEdit() {
  document.getElementById("photoEditorModal").classList.add("hidden");
  _peImage = null;
  _peOnConfirm = null;
}
