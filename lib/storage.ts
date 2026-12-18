import { DEMO_APPLICATIONS, DEMO_PROFILE } from "./demo-data";
import type { Application, ChatMessage, Preferences, Profile } from "./types";

const KEYS = {
  applications: "kantchi.applications.v1",
  profile: "kantchi.profile.v1",
  preferences: "kantchi.preferences.v1",
  session: "kantchi.session.v1",
  chat: "kantchi.chat.v1",
} as const;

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
  loadApplications: (): Application[] => read(KEYS.applications, DEMO_APPLICATIONS),
  saveApplications: (applications: Application[]): void =>
    write(KEYS.applications, applications),
  resetApplications: (): Application[] => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(KEYS.applications);
    }
    return DEMO_APPLICATIONS;
  },

  loadProfile: (): Profile => read(KEYS.profile, DEMO_PROFILE),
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

  loadChat: (): ChatMessage[] => read<ChatMessage[]>(KEYS.chat, []),
  saveChat: (messages: ChatMessage[]): void => write(KEYS.chat, messages),
  clearChat: (): void => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(KEYS.chat);
    }
  },
};
