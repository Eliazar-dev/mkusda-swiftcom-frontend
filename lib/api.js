const BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
export const SLUG = process.env.NEXT_PUBLIC_ORG_SLUG || "mkusda";
const KEY = "swiftcom_tokens";

export const tokens = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } },
  set(t) { localStorage.setItem(KEY, JSON.stringify(t)); },
  clear() { localStorage.removeItem(KEY); },
};

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function raw(path, { method = "GET", body, token } = {}) {
  const res = await fetch(BASE + path, {
    method, cache: "no-store",
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { res, data };
}

function message(d) {
  if (!d) return "";
  if (typeof d === "string") return d;
  if (d.detail) return [].concat(d.detail).join(" ");
  const first = Object.entries(d)[0];
  return first ? `${first[0]}: ${[].concat(first[1]).join(" ")}` : "";
}

export async function api(path, opts = {}) {
  const t = opts.public ? null : tokens.get();
  let { res, data } = await raw(path, { ...opts, token: t?.access });
  if (res.status === 401 && t?.refresh) {
    const r = await raw("/api/auth/refresh/", { method: "POST", body: { refresh: t.refresh } });
    if (r.res.ok) {
      tokens.set({ ...t, access: r.data.access });
      ({ res, data } = await raw(path, { ...opts, token: r.data.access }));
    } else {
      tokens.clear();
      if (typeof window !== "undefined") window.location.href = "/login";
    }
  }
  if (!res.ok) throw new ApiError(message(data) || "Something went wrong. Please try again.", res.status);
  return data;
}

export const list = (d) => (Array.isArray(d) ? d : d?.results || []);

export async function upload(file) {
  const t = tokens.get();
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/upload", { method: "POST", headers: { Authorization: "Bearer " + (t?.access || "") }, body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(d.detail || "Upload failed", r.status);
  return d.url;
}

export async function openStamped(id) {
  const t = tokens.get();
  const r = await fetch(`${BASE}/api/requests/${id}/stamped/`, { headers: { Authorization: "Bearer " + (t?.access || "") } });
  if (!r.ok) throw new ApiError("Could not build the stamped letter.", r.status);
  window.open(URL.createObjectURL(await r.blob()), "_blank");
}
