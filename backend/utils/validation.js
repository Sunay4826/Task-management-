export const isValidEmail = (email) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);

export const toTaskStatusEnum = (status) => {
  if (!status) return null;
  const value = String(status).toLowerCase();
  if (value === "pending") return "PENDING";
  if (value === "completed") return "COMPLETED";
  return null;
};

export const fromTaskStatusEnum = (status) =>
  status === "COMPLETED" ? "completed" : "pending";
