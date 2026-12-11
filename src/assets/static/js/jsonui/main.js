import { loadSpec, loadData } from "./api.js";
import { renderPage, skeleton } from "./renderer.js";
import { mountEditor } from "./editor.js";
import { h, alertBox, isDark } from "./dom.js";

const STORAGE_KEY = "mazer_tracker_data_v1";
const root = document.getElementById("jsonui-app");
const state = { spec: null, data: null, original: null };

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
  } catch {
    // Ignore storage quota or private-browsing restrictions
  }
}

function loadSavedData(fallbackData) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : fallbackData;
  } catch {
    return fallbackData;
  }
}

const ctx = {
  charts: [],
  async addRow(target, row) {
    const list = state.data[target];
    if (!Array.isArray(list)) {
      throw new Error(`Target dataset "${target}" not found in data.json`);
    }
    const nextId = Math.max(100, ...list.map((r) => Number(r.id) || 0)) + 1;
    list.unshift({ id: nextId, ...row });

    // Log new tasks into the Recent Activity feed automatically
    if (target === "tasks" && Array.isArray(state.data.activity)) {
      state.data.activity.unshift({
        who: row.assignee || "Team Member",
        what: `added "${row.task}" (${row.status || "To do"})`,
        when: "Just now",
      });
    }

    saveData();
    draw();
  },
};

const draw = () => renderPage(state.spec, state.data, root, ctx);

function updateTitle(title) {
  const safeTitle = title || "Dashboard";
  document.title = `${safeTitle} - Mazer`;
  const titleEl = document.getElementById("page-title");
  if (titleEl) {
    titleEl.textContent = safeTitle;
  }
}

async function load() {
  root.replaceChildren(skeleton());
  try {
    const [spec, defaultData] = await Promise.all([loadSpec(), loadData()]);
    state.spec = spec;
    state.data = loadSavedData(defaultData);
    state.original = JSON.stringify(spec, null, 2);
    updateTitle(state.spec.title);
    draw();
  } catch (e) {
    root.replaceChildren(
      alertBox(`Could not load the dashboard. ${e.message}`),
      h("button", { class: "btn btn-primary", onclick: load }, "Try again")
    );
  }
}

// Live spec editor
let editor = null;
const errBox = document.getElementById("editor-error");
const editorCollapse = document.getElementById("editorCollapse");

editorCollapse?.addEventListener("shown.bs.collapse", async () => {
  editor ??= await mountEditor(document.getElementById("spec-editor"), state.original ?? "{}");
});

document.getElementById("apply-spec")?.addEventListener("click", () => {
  try {
    state.spec = JSON.parse(editor.get());
    errBox.replaceChildren();
    updateTitle(state.spec.title);
    draw();
  } catch (e) {
    errBox.replaceChildren(alertBox(`Invalid JSON: ${e.message}`));
  }
});

document.getElementById("reset-spec")?.addEventListener("click", async () => {
  if (!state.original) return;
  localStorage.removeItem(STORAGE_KEY);
  editor?.set(state.original);
  state.spec = JSON.parse(state.original);
  state.data = await loadData();
  errBox.replaceChildren();
  updateTitle(state.spec.title);
  draw();
});

// Redraw charts and sync Monaco theme when Mazer's dark/light toggle changes
new MutationObserver(() => {
  if (window.monaco?.editor) {
    window.monaco.editor.setTheme(isDark() ? "vs-dark" : "vs");
  }
  if (state.spec) draw();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });

load();