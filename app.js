function $(sel, root = document) {
  return root.querySelector(sel);
}
function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function categoryPillClass(category) {
  const c = String(category || "").toLowerCase();
  if (c.includes("food")) return "food";
  if (c.includes("medical")) return "medical";
  if (c.includes("skill")) return "training";
  if (c.includes("government")) return "scheme";
  return "brand";
}

function formatUpdated(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  } catch {
    return "";
  }
}

function sortResourcesForBrowse(resources) {
  return [...resources]
    .filter((r) => r.status === "Published")
    .sort((a, b) => {
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      return String(b.lastUpdated || "").localeCompare(String(a.lastUpdated || ""));
    });
}

function matchesQuery(resource, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  const hay = [
    resource.title,
    resource.summary,
    resource.description,
    resource.providerName,
    resource.category,
    resource.locationArea,
    resource.city,
    resource.state,
    resource.pincode,
    resource.address,
    resource.timings,
    resource.eligibility,
    resource.documents,
  ]
    .filter(Boolean)
    .join(" • ")
    .toLowerCase();
  return hay.includes(q);
}

function matchesFilters(resource, filters) {
  const catOk = !filters.category || filters.category === "All" || resource.category === filters.category;
  const verifiedOk =
    filters.verified === "Any" ||
    (filters.verified === "Verified" && !!resource.verified) ||
    (filters.verified === "Unverified" && !resource.verified);

  const pin = String(filters.pincode || "").trim();
  const pincodeOk = !pin || String(resource.pincode || "").trim() === pin;

  const city = String(filters.city || "").trim().toLowerCase();
  const cityOk = !city || String(resource.city || "").trim().toLowerCase().includes(city);

  return catOk && verifiedOk && pincodeOk && cityOk;
}

function getUrlParam(name) {
  const u = new URL(window.location.href);
  return u.searchParams.get(name);
}

function setUrlParam(name, value) {
  const u = new URL(window.location.href);
  if (!value) u.searchParams.delete(name);
  else u.searchParams.set(name, value);
  window.history.replaceState({}, "", u.toString());
}

