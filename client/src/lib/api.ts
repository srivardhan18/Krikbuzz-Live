export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

export const SOCKET_URL = API_URL;

export async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new Error("Unable to reach the server. Check your connection and try again.");
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      response.status >= 500
        ? "The server is temporarily unavailable. Please try again."
        : "The server returned an unexpected response. Please try again.",
    );
  }

  let result: T & { success?: boolean; error?: string };
  try {
    result = await response.json() as T & { success?: boolean; error?: string };
  } catch {
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!response.ok || result.success === false) {
    throw new Error(result.error || "The request could not be completed.");
  }
  return result;
}
