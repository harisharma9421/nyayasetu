import { apiFetch, getAuthToken } from "./api";

const TOKEN_KEY = "nyayasetu_token";

interface AuthUser {
  id: string;
  name?: string;
  email?: string;
  role: string;
  isAnonymous?: boolean;
}

interface AuthPayload {
  token: string;
  user: AuthUser;
}

export const getStoredToken = () => getAuthToken();

export function storeAuth(payload: AuthPayload) {
  localStorage.setItem(TOKEN_KEY, payload.token);
  localStorage.setItem("nyayasetu_user", JSON.stringify(payload.user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("nyayasetu_user");
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await apiFetch<AuthPayload>("/auth/register", {
    method: "POST",
    body: input
  });
  storeAuth(res.data);
  return res.data;
}

export async function loginUser(input: { email: string; password: string }) {
  const res = await apiFetch<AuthPayload>("/auth/login", {
    method: "POST",
    body: input
  });
  storeAuth(res.data);
  return res.data;
}

export async function createAnonymousSession() {
  const res = await apiFetch<AuthPayload>("/auth/anonymous", {
    method: "POST"
  });
  storeAuth(res.data);
  return res.data;
}


