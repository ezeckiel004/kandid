import type { Application, Preferences, Profile } from "./types";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

/** Le backend NestJS est utilisé dès que NEXT_PUBLIC_API_URL est défini. */
export const apiEnabled = BASE_URL.length > 0;

const TOKEN_KEY = "kantchi.token.v1";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setApiToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Stockage indisponible : le jeton reste en mémoire pour la session.
  }
}

/**
 * Le serveur Kandid peut être en veille (offre gratuite Render).
 * On attend qu'il réponde avant les envois lourds (CV, image).
 */
async function waitForServer(timeoutMs = 70000): Promise<void> {
  if (!BASE_URL) return;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`, { cache: "no-store" });
      if (response.ok) return;
    } catch {
      // Le serveur démarre encore : on réessaie.
    }
    await new Promise((resolve) => setTimeout(resolve, 2500));
  }
  throw new ApiError(
    "Le serveur Kandid met trop de temps à démarrer. Réessayez dans un instant.",
    0,
  );
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body ? { "Content-Type": "application/json" } : {}),
    ...((init.headers as Record<string, string> | undefined) ?? {}),
  };
  const token = getApiToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, { ...init, headers });
  } catch {
    throw new ApiError(
      "Impossible de joindre le serveur Kandid. Vérifiez votre connexion et réessayez.",
      0,
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | (T & { message?: string | string[] })
    | null;

  if (!response.ok) {
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new ApiError(
        "Le serveur Kandid démarre. Patientez quelques secondes et réessayez.",
        response.status,
      );
    }
    const raw = payload?.message;
    const message = Array.isArray(raw) ? raw[0] : raw;
    throw new ApiError(message ?? "La requête a échoué. Réessayez.", response.status);
  }

  return payload as T;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
  profile: Profile;
  preferences: Preferences;
}

export const api = {
  requestRegisterCode: (input: { name: string; email: string; password: string }) =>
    request<{ sent: boolean; expiresInMinutes: number; resendAfterSeconds: number }>(
      "/auth/register/code",
      { method: "POST", body: JSON.stringify(input) },
    ),

  register: (input: { email: string; code: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(input) }),

  login: (input: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(input) }),

  requestPasswordResetCode: (input: { email: string }) =>
    request<{ sent: boolean; expiresInMinutes: number; resendAfterSeconds: number }>(
      "/auth/password/reset/code",
      { method: "POST", body: JSON.stringify(input) },
    ),

  resetPassword: (input: { email: string; code: string; password: string }) =>
    request<{ reset: boolean }>("/auth/password/reset", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  assistantChat: async (input: {
    message: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    image?: { mimeType: "image/jpeg" | "image/png" | "image/webp"; data: string };
  }) => {
    if (input.image) await waitForServer();
    return request<{ reply: string; imageUrl?: string }>("/assistant/chat", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  extractOffer: (input: { text: string }) =>
    request<{
      organisation: string;
      role: string;
      type: "emploi" | "bourse" | "programme";
      location: string;
      deadline: string | null;
    }>("/assistant/extract-offer", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  extractCv: async (input: {
    fileName: string;
    mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
    data: string;
  }) => {
    await waitForServer();
    return request<{
      profile: Profile;
      cv: {
        name: string;
        email: string;
        phone: string;
        city: string;
        targetRole: string;
        headline: string;
        skills: string;
        experience: string;
        education: string;
        languages: string;
        summary: string;
      };
    }>("/profile/cv", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  me: () => request<MeResponse>("/auth/me"),

  listApplications: () => request<{ applications: Application[] }>("/applications"),

  createApplication: (input: Omit<Application, "id">) =>
    request<{ application: Application }>("/applications", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateApplication: (id: string, changes: Partial<Omit<Application, "id">>) =>
    request<{ application: Application }>(`/applications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }),

  deleteApplication: (id: string) =>
    request<{ deleted: boolean }>(`/applications/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  updateProfile: (profile: Profile) =>
    request<{ profile: Profile }>("/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),

  updatePreferences: (preferences: Preferences) =>
    request<{ preferences: Preferences }>("/preferences", {
      method: "PUT",
      body: JSON.stringify(preferences),
    }),
};
