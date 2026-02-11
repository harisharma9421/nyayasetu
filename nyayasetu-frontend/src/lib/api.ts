const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export const getApiBaseUrl = () => API_BASE_URL.replace(/\/+$/, "");

export const getAuthToken = () => localStorage.getItem("nyayasetu_token") || "";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  auth?: boolean;
}

interface ApiResponseShape<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: { message: string; path?: string[] }[];
}

export async function apiFetch<T = unknown>(path: string, options: RequestOptions = {}) {
  const url = `${getApiBaseUrl()}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (options.auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  let json: ApiResponseShape<T>;
  try {
    json = (await res.json()) as ApiResponseShape<T>;
  } catch {
    throw new Error("Unexpected response from server");
  }

  if (!res.ok || !json.success) {
    const details = json.errors?.map((e) => e.message).join("; ");
    throw new Error(details || json.message || "Request failed");
  }

  return json;
}

