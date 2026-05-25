const API_BASE = "http://127.0.0.1:4000";

async function request(path, options) {
  const response = await fetch(`${API_BASE}${path}`, options);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Request failed");
  }

  return response.json();
}

export function assetUrl(url) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API_BASE}${url}`;
}

export function getMe() {
  return request("/api/me");
}

export function updateMe(profile) {
  return request("/api/me", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
}

export function getVideos({ category = "For You", section = "Home", q = "" } = {}) {
  const params = new URLSearchParams({ category, section, q });
  return request(`/api/videos?${params.toString()}`);
}

export function getVideo(id) {
  return request(`/api/videos/${id}`);
}

export function uploadVideo(formData) {
  return request("/api/videos", {
    method: "POST",
    body: formData,
  });
}

export function likeVideo(id) {
  return request(`/api/videos/${id}/like`, {
    method: "POST",
  });
}

export function addComment(id, text) {
  return request(`/api/videos/${id}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
}

export function toggleSubscription(channel) {
  return request("/api/subscriptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ channel }),
  });
}
