"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEMO_APPLICATIONS, DEMO_PROFILE } from "@/lib/demo-data";
import { storage } from "@/lib/storage";
import type {
  Application,
  ApplicationStatus,
  Preferences,
  Profile,
} from "@/lib/types";

export type Focus = "tous" | "emploi" | "bourses";

interface AppStateValue {
  applications: Application[];
  visibleApplications: Application[];
  profile: Profile;
  preferences: Preferences;
  focus: Focus;
  hydrated: boolean;
  setFocus: (focus: Focus) => void;
  setProfile: (profile: Profile) => void;
  setPreferences: (preferences: Preferences) => void;
  addApplication: (application: Omit<Application, "id">) => void;
  updateApplication: (id: string, changes: Partial<Omit<Application, "id">>) => void;
  updateStatus: (id: string, status: ApplicationStatus) => void;
  deleteApplication: (id: string) => void;
  resetDemo: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export const FOCUS_LABELS: Record<Focus, string> = {
  tous: "Tous les dossiers",
  emploi: "Candidatures emploi",
  bourses: "Bourses & programmes",
};

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(DEMO_APPLICATIONS);
  const [profile, setProfileState] = useState<Profile>(DEMO_PROFILE);
  const [preferences, setPreferencesState] = useState<Preferences>({
    theme: "light",
    notifications: true,
    weeklyDigest: false,
  });
  const [focus, setFocus] = useState<Focus>("tous");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setApplications(storage.loadApplications());
    setProfileState(storage.loadProfile());
    setPreferencesState(storage.loadPreferences());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    storage.saveApplications(applications);
  }, [applications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    storage.saveProfile(profile);
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    storage.savePreferences(preferences);
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences, hydrated]);

  const addApplication = useCallback((application: Omit<Application, "id">) => {
    const id = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setApplications((current) => [{ ...application, id }, ...current]);
  }, []);

  const updateApplication = useCallback(
    (id: string, changes: Partial<Omit<Application, "id">>) => {
      setApplications((current) =>
        current.map((application) =>
          application.id === id ? { ...application, ...changes } : application,
        ),
      );
    },
    [],
  );

  const updateStatus = useCallback((id: string, status: ApplicationStatus) => {
    setApplications((current) =>
      current.map((application) =>
        application.id === id ? { ...application, status } : application,
      ),
    );
  }, []);

  const deleteApplication = useCallback((id: string) => {
    setApplications((current) => current.filter((application) => application.id !== id));
  }, []);

  const resetDemo = useCallback(() => {
    setApplications(storage.resetApplications());
  }, []);

  const setProfile = useCallback((next: Profile) => {
    setProfileState(next);
  }, []);

  const setPreferences = useCallback((next: Preferences) => {
    setPreferencesState(next);
  }, []);

  const visibleApplications = useMemo(() => {
    if (focus === "emploi") {
      return applications.filter((application) => application.type === "emploi");
    }
    if (focus === "bourses") {
      return applications.filter((application) => application.type !== "emploi");
    }
    return applications;
  }, [applications, focus]);

  const value: AppStateValue = {
    applications,
    visibleApplications,
    profile,
    preferences,
    focus,
    hydrated,
    setFocus,
    setProfile,
    setPreferences,
    addApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
    resetDemo,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState doit être utilisé dans AppStateProvider.");
  }
  return context;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
