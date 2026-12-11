const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const TOKEN_KEY = "equiprent_jwt";
const EMAIL_KEY = "equiprent_jwt_email";

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
}

export async function getAuthToken(email?: string): Promise<string | null> {
  if (typeof window === "undefined" || !email) return null;

  const cleanEmail = email.trim();
  const cachedToken = localStorage.getItem(TOKEN_KEY);
  const cachedEmail = localStorage.getItem(EMAIL_KEY);

  if (cachedToken && cachedEmail === cleanEmail) {
    return cachedToken;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.token) {
      localStorage.setItem(TOKEN_KEY, json.token);
      localStorage.setItem(EMAIL_KEY, cleanEmail);
      return json.token as string;
    }
  } catch {
    return null;
  }

  return null;
}

export async function getAuthHeaders(
  email?: string
): Promise<Record<string, string>> {
  const token = await getAuthToken(email);
  return token ? { Authorization: `Bearer ${token}` } : {};
}
