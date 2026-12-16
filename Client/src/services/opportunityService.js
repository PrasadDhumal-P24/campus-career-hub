import { request } from "./http";

const BASE = "/api/opportunities";

export async function getOpportunities() {
  const data = await request(BASE);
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
