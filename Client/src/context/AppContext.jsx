import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { savedService } from "../services/savedService";
import { useAuth } from "./AuthContext";

const AppContext = createContext(null);
const NO_IDS = [];

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

// Shared UI state: toast messages and the ids of the signed-in student's saved opportunities.
export function AppProvider({ children }) {
  const { student } = useAuth();
  const studentId = student?.id || "";

  const [toast, setToast] = useState(null);
  const [saved, setSaved] = useState({ userId: "", ids: NO_IDS });

  const notify = useCallback((message, kind = "ok") => setToast({ message, kind, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!studentId) return undefined;
    let active = true;
    savedService.ids()
      .then((ids) => active && setSaved({ userId: studentId, ids }))
      .catch(() => {});
    return () => { active = false; };
  }, [studentId]);

  const savedIds = studentId && saved.userId === studentId ? saved.ids : NO_IDS;

  // Resolves to false when nobody is signed in as a student, so the caller can redirect to login.
  const toggleSaved = useCallback(async (id) => {
    if (!studentId) {
      notify("Log in as a student to save opportunities.", "warn");
      return false;
    }
    const isSaved = savedIds.includes(id);
    try {
      if (isSaved) await savedService.remove(id);
      else await savedService.add(id);
      setSaved({ userId: studentId, ids: isSaved ? savedIds.filter((x) => x !== id) : [...savedIds, id] });
      notify(isSaved ? "Removed from saved." : "Saved. Find it under Saved.");
    } catch (error) {
      notify(error.message, "warn");
    }
    return true;
  }, [studentId, savedIds, notify]);

  const value = useMemo(
    () => ({ toast, notify, savedIds, toggleSaved }),
    [toast, notify, savedIds, toggleSaved]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
