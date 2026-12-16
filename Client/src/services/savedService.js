// Saved opportunities. Stored in this browser for now.
// When the backend has saved-opportunity routes, replace the bodies of these
// functions with request() calls. The rest of the app does not change.
const keyFor = (userKey) => `cch_saved_${userKey}`;

function read(userKey) {
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(userKey)));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function write(userKey, ids) {
  try {
    localStorage.setItem(keyFor(userKey), JSON.stringify(ids));
  } catch {
    // Storage unavailable: keep working in memory only
  }
  return ids;
}

export const savedService = {
  get: (userKey) => read(userKey),
  toggle(userKey, id) {
    const ids = read(userKey);
    return write(userKey, ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  },
  remove: (userKey, id) => write(userKey, read(userKey).filter((x) => x !== id))
};
