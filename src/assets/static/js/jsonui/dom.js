// Tiny DOM helper. Text always goes through textContent/createTextNode, never innerHTML.
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
export const alertBox = (msg, type = "danger") => h("div", { class: `alert alert-${type}`, role: "alert" }, msg);
export const isDark = () => document.documentElement.getAttribute("data-bs-theme") === "dark";
