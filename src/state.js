const fs = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, '..', 'data', 'state.json');
const MAX_SEEN_PER_SOURCE = 100;

function ensureDir() {
  const dir = path.dirname(STATE_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadState() {
  ensureDir();
  if (!fs.existsSync(STATE_FILE)) {
    return {};
  }

  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[state] Gagal membaca state.json, reset ke kosong:', err.message);
    return {};
  }
}

function saveState(state) {
  ensureDir();
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, STATE_FILE);
}

function getSeenIds(state, source) {
  return Array.isArray(state[source]) ? state[source] : [];
}

function markSeen(state, source, ids) {
  const existing = getSeenIds(state, source);
  const merged = [...existing];

  for (const id of ids) {
    if (id && !merged.includes(id)) {
      merged.push(id);
    }
  }

  // Simpan hanya ID terbaru agar file state.json tetap kecil
  state[source] = merged.slice(-MAX_SEEN_PER_SOURCE);
  saveState(state);
}

module.exports = {
  loadState,
  getSeenIds,
  markSeen,
};
