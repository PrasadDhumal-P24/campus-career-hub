const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "")
).replace(/\/$/, "");

if (!API_BASE_URL) {
  throw new Error(
    "VITE_API_BASE_URL is missing. Please configure it in your environment."
  );
}

export default API_BASE_URL;
