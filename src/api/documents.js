const BASE = "http://localhost:3000/api";

async function req(path, init) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}

// ── Documents ─────────────────────────────────────────────────────────────────
export const documentsApi = {
  list:        ()            => req("/documents"),
  get:         (id)          => req(`/documents/${id}`),
  create:      (body)        => req("/documents",              { method: "POST", body: JSON.stringify(body) }),
  update:      (id, body)    => req(`/documents/${id}`,        { method: "PUT",  body: JSON.stringify(body) }),
  delete:      (id)          => req(`/documents/${id}`,        { method: "DELETE" }),
  saveCanvas:  (id, canvas)  => req(`/documents/${id}/canvas`, { method: "PUT",  body: JSON.stringify(canvas) }),
  loadCanvas:  (id)          => req(`/documents/${id}/canvas`),
};

// ── Stations ──────────────────────────────────────────────────────────────────
export const stationsApi = {
  list:       ()         => req("/stations"),
  operations: (id)       => req(`/stations/${id}/operations`),
  create:     (body)     => req("/stations",       { method: "POST",   body: JSON.stringify(body) }),
  update:     (id, body) => req(`/stations/${id}`, { method: "PUT",    body: JSON.stringify(body) }),
  delete:     (id)       => req(`/stations/${id}`, { method: "DELETE" }),
  link:       (body)     => req("/stations/link",  { method: "POST",   body: JSON.stringify(body) }),
  unlink:     (body)     => req("/stations/link",  { method: "DELETE", body: JSON.stringify(body) }),
};

// ── Operations ────────────────────────────────────────────────────────────────
export const operationsApi = {
  get:       (id)        => req(`/operations/${id}`),
  create:    (body)      => req("/operations",           { method: "POST",   body: JSON.stringify(body) }),
  update:    (id, body)  => req(`/operations/${id}`,     { method: "PUT",    body: JSON.stringify(body) }),
  delete:    (id)        => req(`/operations/${id}`,     { method: "DELETE" }),
  listSubs:  (id)        => req(`/operations/${id}/subs`),
  createSub: (body)      => req("/operations/subs",      { method: "POST",   body: JSON.stringify(body) }),
  updateSub: (id, body)  => req(`/operations/subs/${id}`, { method: "PUT",   body: JSON.stringify(body) }),
  deleteSub: (id)        => req(`/operations/subs/${id}`, { method: "DELETE" }),
};

// ── Signatures ────────────────────────────────────────────────────────────────
export const signaturesApi = {
  list:   ()         => req("/signatures"),
  get:    (id)       => req(`/signatures/${id}`),
  create: (body)     => req("/signatures",       { method: "POST",   body: JSON.stringify(body) }),
  update: (id, body) => req(`/signatures/${id}`, { method: "PUT",    body: JSON.stringify(body) }),
  delete: (id)       => req(`/signatures/${id}`, { method: "DELETE" }),
};
