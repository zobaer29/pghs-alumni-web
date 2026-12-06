export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "")
).replace(/\/$/, "");

export const apiUrl = (path: string) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
};

export const parseJsonResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();

  if (!contentType.includes("application/json")) {
    throw new Error(
      `API returned ${contentType || "an unexpected response"} (${response.status}). Check NEXT_PUBLIC_API_URL.`,
    );
  }

  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(
      `API returned invalid JSON (${response.status}). Check NEXT_PUBLIC_API_URL.`,
    );
  }
};

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
) {
  const headers = new Headers(init.headers);
  if (
    !["GET", "HEAD", "OPTIONS"].includes((init.method || "GET").toUpperCase())
  )
    headers.set("X-Alumni-Request", "1");
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(30000)])
    : AbortSignal.timeout(30000);
  return fetch(input, { ...init, headers, signal, credentials: "include" });
}

export function apiError(
  data: { message?: unknown; error?: string },
  fallback = "Request failed. Please try again.",
): string {
  if (typeof data.message === "string") return data.message;
  if (Array.isArray(data.message))
    return data.message
      .filter((value): value is string => typeof value === "string")
      .join(" ");
  return data.error || fallback;
}
