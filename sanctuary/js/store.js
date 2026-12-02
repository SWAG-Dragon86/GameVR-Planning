const STATE_KEY = "sanctuary-atelier-v1";
const BUILD_KEY = "sanctuary-atelier-builds-v1";

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode or a full disk: the page still works for this visit */
  }
}

export function loadState() {
  const data = read(STATE_KEY);
  if (!data || data.v !== 1) return null;
  return data.state || null;
}

export function saveState(state) {
  write(STATE_KEY, { v: 1, state });
}

export function loadBuilds() {
  const data = read(BUILD_KEY);
  return Array.isArray(data) ? data : [];
}

export function saveBuilds(builds) {
  write(BUILD_KEY, builds);
}
