const KEY = "cimkek";
const MAX_ITEMS = 60;

const FIELDS = ["type", "caption", "text", "from", "date", "icon", "frame", "layout", "font"];
const contentOf = (label) => JSON.stringify(FIELDS.map((field) => label[field] ?? ""));

export function loadHistory() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch (e) {
    console.warn("A korábbi címkék mentése nem sikerült", e);
  }
}

/** A legutóbbi kerül előre, ugyanaz a címke csak egyszer szerepel. */
export function addToHistory(label) {
  save([label, ...loadHistory().filter((item) => contentOf(item) !== contentOf(label))]);
}

export function removeFromHistory(label) {
  save(loadHistory().filter((item) => contentOf(item) !== contentOf(label)));
}
