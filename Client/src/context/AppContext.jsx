import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { deleteOpportunity, getOpportunities, saveOpportunity } from "../services/opportunityService";
import { savedService } from "../services/savedService";
import { useAuth } from "./AuthContext";

const AppContext = createContext(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

export function AppProvider({ children }) {
  const { student } = useAuth();
  const userKey = student?.email || "";

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedByUser, setSavedByUser] = useState({});
  const [toast, setToast] = useState(null);

  const savedIds = useMemo(
    () => (userKey ? savedByUser[userKey] ?? savedService.get(userKey) : []),
    [userKey, savedByUser]
  );

  const notify = useCallback((message, kind = "ok") => setToast({ message, kind, id: Date.now() }), []);

  const load = useCallback(async () => {
    try {
      setOpportunities(await getOpportunities());
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Unable to load opportunities.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");
    return load();
  }, [load]);

  // Toasts clear themselves
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const saveItem = useCallback(async (data, id) => {
    const item = await saveOpportunity(data, id);
    setOpportunities((previous) =>
      id ? previous.map((o) => (o._id === id ? item : o)) : [item, ...previous]
    );
    return item;
  }, []);

  const removeItem = useCallback(async (id) => {
    await deleteOpportunity(id);
    setOpportunities((previous) => previous.filter((o) => o._id !== id));
    if (userKey) setSavedByUser((previous) => ({ ...previous, [userKey]: savedService.remove(userKey, id) }));
  }, [userKey]);

  // Returns false when nobody is signed in, so the caller can redirect to login.
  const toggleSaved = useCallback((id) => {
    if (!userKey) {
      notify("Log in as a student to save opportunities.", "warn");
      return false;
    }
    const next = savedService.toggle(userKey, id);
    setSavedByUser((previous) => ({ ...previous, [userKey]: next }));
    notify(next.includes(id) ? "Saved. Find it under Saved." : "Removed from saved.");
    return true;
  }, [userKey, notify]);

  const value = useMemo(
    () => ({ opportunities, loading, error, reload, saveItem, removeItem, savedIds, toggleSaved, toast, notify }),
    [opportunities, loading, error, reload, saveItem, removeItem, savedIds, toggleSaved, toast, notify]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
