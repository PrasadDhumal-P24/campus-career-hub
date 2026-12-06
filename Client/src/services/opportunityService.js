
import API_BASE_URL from "./api";

const API_URL = `${API_BASE_URL}/api/opportunities`;

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function getOpportunities() {
  const response = await fetch(API_URL);
  const data = await handleResponse(response);

  return data.opportunities;
}

export async function saveOpportunity(formData, editingId) {
  const isEditing = Boolean(editingId);

  const response = await fetch(
    isEditing ? `${API_URL}/${editingId}` : API_URL,
    {
      method: isEditing ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    }
  );

  const data = await handleResponse(response);

  return data.opportunity;
}

export async function deleteOpportunity(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  await handleResponse(response);
}

