import { registry } from "./components.js";
import { h, alertBox } from "./dom.js";

// Turns a JSON spec + data into DOM. Each section type is looked up in the component registry.
export function renderPage(spec, data, root, ctx) {
  ctx.charts.forEach((c) => c.destroy());
  ctx.charts.length = 0;
  const row = h("div", { class: "row" });
  for (const s of spec.sections) {
    const build = registry[s.type];
    const rows = data[s.source ?? s.target] ?? [];
    const col = h("div", {
      id: s.id ? `section-${s.id}` : null,
      class: `col-12 col-lg-${s.width || 12}`,
    });
    try {
      col.append(build ? build(s, rows, ctx) : alertBox(`Unknown component type "${s.type}".`, "warning"));
    } catch (e) {
      col.append(alertBox(`Could not render "${s.type}": ${e.message}`));
    }
    row.append(col);
  }
  root.replaceChildren(row);
}

export const skeleton = () => h("div", { class: "row" }, [12, 12, 8, 4].map((w) =>
  h("div", { class: `col-12 col-lg-${w}` }, h("div", { class: "card" }, h("div", { class: "card-body placeholder-glow" }, h("span", { class: "placeholder col-12 mb-2" }), h("span", { class: "placeholder col-8" }))))));