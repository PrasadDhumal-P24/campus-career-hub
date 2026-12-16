import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { authService } from "../services/authService";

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

  const login = useCallback(async (role, credentials) => apply(role, await authService.login(role, credentials)), [apply]);
  const register = useCallback(async (role, details) => apply(role, await authService.register(role, details)), [apply]);
  const updateProfile = useCallback(async (patch) => {
    const user = await authService.updateProfile(patch);
    return apply(user.role, user);
  }, [apply]);
  const logout = useCallback(() => {
    authService.logout();
    setStudent(null);
    setRecruiter(null);
  }, []);

  const value = useMemo(
    () => ({ student, recruiter, login, register, updateProfile, logout }),
    [student, recruiter, login, register, updateProfile, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
