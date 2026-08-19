/* ============================================================
   IndexedDB layer — 100% offline storage
   Stores: students, assessments, users, settings, recycle
   ============================================================ */

const DB_NAME = "elds_db";
// v2 adds the "ecceKit" store for ECCE Kit inventory management.
// Existing stores (students, assessments, users, settings) and all
// their data are left completely untouched by this upgrade.
const DB_VERSION = 2;
let _db = null;

function dbOpen() {
  return new Promise((resolve, reject) => {
    if (_db) return resolve(_db);
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("students")) {
        const s = db.createObjectStore("students", { keyPath: "id" });
        s.createIndex("name", "name", { unique: false });
        s.createIndex("admissionNo", "admissionNo", { unique: false });
        s.createIndex("deleted", "deleted", { unique: false });
        s.createIndex("ageGroup", "ageGroup", { unique: false });
      }
      if (!db.objectStoreNames.contains("assessments")) {
        const a = db.createObjectStore("assessments", { keyPath: "id" });
        a.createIndex("studentId", "studentId", { unique: false });
      }
      if (!db.objectStoreNames.contains("users")) {
        db.createObjectStore("users", { keyPath: "username" });
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("ecceKit")) {
        const k = db.createObjectStore("ecceKit", { keyPath: "id" });
        k.createIndex("sr", "sr", { unique: false });
        k.createIndex("corner", "corner", { unique: false });
      }
    };
    req.onsuccess = (e) => { _db = e.target.result; resolve(_db); };
    req.onerror = (e) => reject(e.target.error);
  });
}

function tx(storeName, mode = "readonly") {
  return dbOpen().then(db => db.transaction(storeName, mode).objectStore(storeName));
}

const DB = {
  async put(store, obj) {
    const s = await tx(store, "readwrite");
    return new Promise((res, rej) => {
      const r = s.put(obj);
      r.onsuccess = () => res(obj);
      r.onerror = (e) => rej(e.target.error);
    });
  },
  async get(store, key) {
    const s = await tx(store);
    return new Promise((res, rej) => {
      const r = s.get(key);
      r.onsuccess = () => res(r.result || null);
      r.onerror = (e) => rej(e.target.error);
    });
  },
  async delete(store, key) {
    const s = await tx(store, "readwrite");
    return new Promise((res, rej) => {
      const r = s.delete(key);
      r.onsuccess = () => res(true);
      r.onerror = (e) => rej(e.target.error);
    });
  },
  async all(store) {
    const s = await tx(store);
    return new Promise((res, rej) => {
      const r = s.getAll();
      r.onsuccess = () => res(r.result || []);
      r.onerror = (e) => rej(e.target.error);
    });
  },
  async clear(store) {
    const s = await tx(store, "readwrite");
    return new Promise((res, rej) => {
      const r = s.clear();
      r.onsuccess = () => res(true);
      r.onerror = (e) => rej(e.target.error);
    });
  }
};

function uid(prefix = "id") {
  return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
}
