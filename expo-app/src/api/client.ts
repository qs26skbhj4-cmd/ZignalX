import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_URL = "https://zignalx-1-mernaattalla90.replit.app";

const COOKIE_KEY = "zignalx_session_cookie";

async function getStoredCookie(): Promise<string> {
  return (await AsyncStorage.getItem(COOKIE_KEY)) ?? "";
}

async function storeCookie(headers: Headers): Promise<void> {
  const setCookie = headers.get("set-cookie");
  if (setCookie) {
    const cookiePart = setCookie.split(";")[0];
    await AsyncStorage.setItem(COOKIE_KEY, cookiePart);
  }
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(COOKIE_KEY);
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const cookie = await getStoredCookie();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
      ...(options.headers ?? {}),
    },
  });

  await storeCookie(response.headers);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return response.json() as Promise<T>;
  }
  return null as T;
}

export async function apiGet<T = unknown>(path: string): Promise<T> {
  return apiRequest<T>(path, { method: "GET" });
}

export async function apiPost<T = unknown>(
  path: string,
  body: unknown
): Promise<T> {
  return apiRequest<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
