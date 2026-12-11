// Data layer: the only place that knows where the spec and data come from.
// To use a real backend later, change these two URLs.
const URLS = { spec: "assets/static/data/spec.json", data: "assets/static/data/data.json" };

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request to ${url} failed (${res.status})`);
  return res.json();
}

export const loadSpec = () => getJson(URLS.spec);
export const loadData = () => getJson(URLS.data);
