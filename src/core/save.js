// Versioned, validated, atomic-ish save system.
// Works with any storage adapter implementing getItem/setItem/removeItem.
// Browser uses localStorage; tests use an in-memory adapter.

export const SAVE_VERSION = 1;
const TMP_SUFFIX = ".tmp";

export class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}

export function browserStorage() {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    /* ignore */
  }
  return new MemoryStorage();
}

function migrate(data) {
  // Future migrations go here. Currently only version 1 exists.
  if (!data || typeof data !== "object") return null;
  if (data.version === undefined) data.version = 1;
  return data;
}

export class SaveSystem {
  constructor(storage, key = "cinderhold.save") {
    this.storage = storage;
    this.key = key;
  }

  load() {
    const raw = this.storage.getItem(this.key);
    if (!raw) return null;
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      // Corrupt JSON: quarantine and start fresh rather than crash.
      this.storage.setItem(this.key + ".corrupt", raw);
      this.storage.removeItem(this.key);
      return null;
    }
    return migrate(data);
  }

  save(data) {
    const payload = { ...data, version: SAVE_VERSION, savedAt: Date.now() };
    const json = JSON.stringify(payload);
    // Atomic-ish: write temp, then swap.
    this.storage.setItem(this.key + TMP_SUFFIX, json);
    this.storage.setItem(this.key, json);
    this.storage.removeItem(this.key + TMP_SUFFIX);
    return payload;
  }

  clear() {
    this.storage.removeItem(this.key);
    this.storage.removeItem(this.key + TMP_SUFFIX);
  }
}