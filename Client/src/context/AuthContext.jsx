import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { UNAUTHORIZED_EVENT } from "../services/http";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(() => authService.current("student"));
  const [recruiter, setRecruiter] = useState(() => authService.current("recruiter"));

  const apply = useCallback((role, user) => {
    if (role === "student") setStudent(user);
    else setRecruiter(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setStudent(null);
    setRecruiter(null);
  }, []);

  // On first load, confirm the saved session with the server
  useEffect(() => {
    const role = student ? "student" : recruiter ? "recruiter" : null;
    if (!role) return;
    authService.refresh().then((user) => apply(user.role, user)).catch(() => {
      // 401s are handled by the unauthorized event below. Network errors keep the session.
    });
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The API said the token is invalid or expired
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const login = useCallback(async (role, credentials) => apply(role, await authService.login(role, credentials)), [apply]);
  const register = useCallback(async (role, details) => apply(role, await authService.register(role, details)), [apply]);
  const updateProfile = useCallback(async (patch) => {
    const user = await authService.updateProfile(patch);
    return apply(user.role, user);
  }, [apply]);

  const value = useMemo(
    () => ({ student, recruiter, login, register, updateProfile, logout }),
    [student, recruiter, login, register, updateProfile, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
