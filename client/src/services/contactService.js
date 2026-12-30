import { API_BASE_URL, apiRequest } from "../lib/api";

export function submitContactInquiry(formData) {
  return apiRequest("/api/contact", {
    method: "POST",
    body: formData,
    auth: false,
  });
}

export function getContactInquiries({ category = "", status = "" } = {}) {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (status) {
    params.set("status", status);
  }

  const query = params.toString();
  return apiRequest(`/api/contact-messages${query ? `?${query}` : ""}`);
}

export function getContactInquiry(id) {
  return apiRequest(`/api/contact-messages/${id}`);
}

export function markContactInquiryRead(id) {
  return apiRequest(`/api/contact-messages/${id}/read`, {
    method: "POST",
  });
}

export function replyToContactInquiry(id, body) {
  return apiRequest(`/api/contact-messages/${id}/replies`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export async function downloadContactAttachment(id, filename) {
  const token = localStorage.getItem("nexora_token");
  const response = await fetch(`${API_BASE_URL}/api/contact-messages/${id}/attachment`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event("nexora:auth-invalid"));
    }

    const data = await response.json().catch(() => ({}));
    const error = new Error(data.message || "Unable to download the attachment.");
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "attachment";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
