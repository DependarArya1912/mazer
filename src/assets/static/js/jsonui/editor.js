import { isDark } from "./dom.js";
const CDN = "https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs";

// Loads Monaco from a CDN on first open. Falls back to a plain textarea if it cannot load.
export function mountEditor(container, initial) {
  const fallback = () => { const t = Object.assign(document.createElement("textarea"), { className: "form-control h-100 font-monospace", value: initial }); container.replaceChildren(t); return { get: () => t.value, set: (v) => (t.value = v) }; };
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = `${CDN}/loader.js`;
    s.onerror = () => resolve(fallback());
    s.onload = () => {
      window.require.config({ paths: { vs: CDN } });
      window.require(["vs/editor/editor.main"], () => {
        const ed = window.monaco.editor.create(container, { value: initial, language: "json", automaticLayout: true, minimap: { enabled: false }, theme: isDark() ? "vs-dark" : "vs" });
        resolve({ get: () => ed.getValue(), set: (v) => ed.setValue(v) });
      }, () => resolve(fallback()));
    };
    document.head.append(s);
  });
}
