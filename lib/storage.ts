import { DEMO_APPLICATIONS, DEMO_PROFILE } from "./demo-data";
import type { Application, ChatMessage, Preferences, Profile } from "./types";

const KEYS = {
  applications: "kantchi.applications.v1",
  profile: "kantchi.profile.v1",
  preferences: "kantchi.preferences.v1",
  session: "kantchi.session.v1",
  chat: "kantchi.chat.v2",
} as const;

/** Ancienne clé de discussion (avant le passage à l'assistant Gemini). */
const LEGACY_CHAT_KEY = "kantchi.chat.v1";

function dropLegacyChat(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_CHAT_KEY);
  } catch {
    // Stockage indisponible : on ignore.
  }
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Le stockage peut être indisponible (navigation privée) : on ignore.
  }
}

export const storage = {
  /** Efface les anciennes données de démonstration stockées dans le navigateur. */
  purgeLegacyDemo: (): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(KEYS.applications);
      window.localStorage.removeItem(KEYS.profile);
    } catch {
      // Stockage indisponible : on ignore.
    }
  },

  loadApplications: (): Application[] => read(KEYS.applications, DEMO_APPLICATIONS),
  saveApplications: (applications: Application[]): void =>
    write(KEYS.applications, applications),
  resetApplications: (): Application[] => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(KEYS.applications);
    }
    return DEMO_APPLICATIONS;
  },

  loadProfile: (): Profile => {
    const saved = read<Partial<Profile>>(KEYS.profile, {});
    return {
      name: saved.name ?? DEMO_PROFILE.name,
      email: saved.email ?? DEMO_PROFILE.email,
      city: saved.city ?? DEMO_PROFILE.city,
      targetRole: saved.targetRole ?? DEMO_PROFILE.targetRole,
      headline: saved.headline ?? DEMO_PROFILE.headline,
      phone: saved.phone ?? "",
      skills: saved.skills ?? "",
      experience: saved.experience ?? "",
      education: saved.education ?? "",
      languages: saved.languages ?? "",
      cvSummary: saved.cvSummary ?? "",
    };
  },
  saveProfile: (profile: Profile): void => write(KEYS.profile, profile),

  loadPreferences: (): Preferences =>
    read<Preferences>(KEYS.preferences, {
      theme: "light",
      notifications: true,
      weeklyDigest: false,
    }),
  savePreferences: (preferences: Preferences): void => write(KEYS.preferences, preferences),

  isSignedIn: (): boolean => read<boolean>(KEYS.session, false),
  signIn: (): void => write(KEYS.session, true),
  signOut: (): void => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(KEYS.session);
      window.localStorage.removeItem("kantchi.token.v1");
    }
  },

  loadChat: (): ChatMessage[] => {
    dropLegacyChat();
    return read<ChatMessage[]>(KEYS.chat, []);
  },
  saveChat: (messages: ChatMessage[]): void => {
    dropLegacyChat();
    // Ne jamais stocker d'aperçu base64 (data:) dans le navigateur.
    const safe = messages.map((message) =>
      message.imageUrl && message.imageUrl.startsWith("data:")
        ? { ...message, imageUrl: undefined }
        : message,
    );
    write(KEYS.chat, safe);
  },
  clearChat: (): void => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(KEYS.chat);
      window.localStorage.removeItem(LEGACY_CHAT_KEY);
    }
  },
};
