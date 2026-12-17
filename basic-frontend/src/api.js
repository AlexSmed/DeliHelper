
export const BASE_URL = (import.meta.env.VITE_API_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

export async function request(path, token, method = "GET", body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;

    try {
      message = JSON.parse(text).error || text;
    } catch {}

    throw new Error(
        message || `Anmodningen mislykkedes (${response.status})`
    );
  }

  return response.status === 204 ? null : response.json();
}

export function claims(token) {
  try {
    const s = token.split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const data = JSON.parse(
        new TextDecoder().decode(
            Uint8Array.from(atob(s), c => c.charCodeAt(0))
        )
    );

    return data.exp * 1000 > Date.now() ? data : null;
  } catch {
    return null;
  }
}
