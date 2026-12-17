import API_BASE_URL from "./api";

const TOKEN_KEY = "cch_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

export const UNAUTHORIZED_EVENT = "cch:unauthorized";

// One place for every API call: base URL, JSON, auth header and error handling.
export async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Response had no JSON body
  }

  if (!response.ok) {
    // An expired or invalid session: let the app log the user out
    if (response.status === 401 && token && !path.startsWith("/api/auth/login")) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = data?.errors;
    throw error;
  }

  return data;
}
