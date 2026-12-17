import { useEffect, useState } from "react";

// Runs an async function whenever `deps` change and tracks loading, data and error.
// Previous data stays available while the next request loads (smooth paging).
export function useAsync(fn, deps = []) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: "", data: null, error: "" });
  const key = `${JSON.stringify(deps)}|${tick}`;

  useEffect(() => {
    let active = true;
    fn()
      .then((data) => active && setResult({ key, data, error: "" }))
      .catch((error) => active && setResult({ key, data: null, error: error.message || "Something went wrong" }));
    return () => { active = false; };
    // fn is recreated on every render on purpose; `key` captures the real inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = result.key !== key;
  return {
    data: result.data,
    loading,
    error: loading ? "" : result.error,
    reload: () => setTick((value) => value + 1)
  };
}

export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
