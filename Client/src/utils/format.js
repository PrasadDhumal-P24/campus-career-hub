export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

export const todayInput = () => new Date().toISOString().slice(0, 10);

// A listing with no deadline stays open.
export const isOpen = (job) => {
  if (!job.deadline) return true;
  const end = new Date(job.deadline);
  end.setHours(23, 59, 59, 999);
  return end >= new Date();
};

export const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value);
export const isStrongPassword = (value) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value);
