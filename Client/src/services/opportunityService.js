import { request } from "./http";

const BASE = "/api/opportunities";

function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  });
  const text = query.toString();
  return text ? `?${text}` : "";
}

// Returns { opportunities, total, page, pages, limit, count }
export const getOpportunities = (params) => request(`${BASE}${toQuery(params)}`);

export async function getOpportunityFilters() {
  return request(`${BASE}/filters`);
}

export async function getMyOpportunities() {
  const data = await request(`${BASE}/mine`);
  return data.opportunities;
}

export async function getOpportunity(id) {
  const data = await request(`${BASE}/${id}`);
  return data.opportunity;
}

export async function saveOpportunity(formData, editingId) {
  const data = await request(editingId ? `${BASE}/${editingId}` : BASE, {
    method: editingId ? "PATCH" : "POST",
    body: formData
  });
  return data.opportunity;
}

export async function deleteOpportunity(id) {
  await request(`${BASE}/${id}`, { method: "DELETE" });
}
