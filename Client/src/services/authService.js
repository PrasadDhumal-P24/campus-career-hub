import { request, tokenStore } from "./http";

// Demo mode keeps sign-in working in the browser until the backend has
// /api/auth/register, /api/auth/login and /api/auth/me.
// Set VITE_USE_MOCK_AUTH=false in Client/.env to use the real API.
export const AUTH_IS_MOCK = import.meta.env.VITE_USE_MOCK_AUTH !== "false";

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
  else tokenStore.clear();
  return user;
}

export const authService = {
  current(role) {
    const session = readSession();
    return session?.user?.role === role ? session.user : null;
  },

  async register(role, { name, organisation, email, password }) {
    if (AUTH_IS_MOCK) {
      return persist({ id: `demo-${Date.now()}`, role, name, email, organisation });
    }
    const data = await request("/api/auth/register", {
      method: "POST",
      body: { role, name, organisation, email, password }
    });
    return persist(data.user, data.token);
  },

  async login(role, { email, password }) {
    if (AUTH_IS_MOCK) {
      return persist({
        id: `demo-${email}`,
        role,
        name: email.split("@")[0],
        email,
        organisation: role === "recruiter" ? "Your Organisation" : undefined
      });
    }
    const data = await request("/api/auth/login", {
      method: "POST",
      body: { role, email, password }
    });
    return persist(data.user, data.token);
  },

  async updateProfile(patch) {
    const session = readSession();
    if (!session?.user) throw new Error("You are not signed in.");
    if (AUTH_IS_MOCK) return persist({ ...session.user, ...patch });
    const data = await request("/api/auth/me", { method: "PATCH", body: patch });
    return persist(data.user, tokenStore.get());
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    tokenStore.clear();
  }
};
