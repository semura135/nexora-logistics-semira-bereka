export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiRequest(endpoint, options = {}) {
  const { auth = true, headers: optionHeaders, ...fetchOptions } = options;
  const token = auth ? localStorage.getItem("nexora_token") : null;
  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...optionHeaders,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token && endpoint !== "/api/auth/login") {
      window.dispatchEvent(new Event("nexora:auth-invalid"));
    }

    const error = new Error(data.message || "Something went wrong.");
    error.status = response.status;
    throw error;
  }

  return data;
}
