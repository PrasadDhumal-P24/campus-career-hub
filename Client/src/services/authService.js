import { request, tokenStore } from "./http";

const SESSION_KEY = "cch_session";

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function persist(user, token) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user }));
  if (token) tokenStore.set(token);
  return user;
}

export const authService = {
  // The saved user is only trusted for display. The server re-checks the token on every request.
  current(role) {
    const session = readSession();
    return tokenStore.get() && session?.user?.role === role ? session.user : null;
  },

  async register(role, { name, organisation, email, password }) {
    const data = await request("/api/auth/register", {
      method: "POST",
      body: { role, name, organisation, email, password }
    });
    return persist(data.user, data.token);
  },

  async login(role, { email, password }) {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: { role, email, password }
    });
    return persist(data.user, data.token);
  },

  async refresh() {
    const data = await request("/api/auth/me");
    return persist(data.user, tokenStore.get());
  },

  async updateProfile(patch) {
    const data = await request("/api/auth/me", { method: "PATCH", body: patch });
    return persist(data.user, tokenStore.get());
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    tokenStore.clear();
  }
};
