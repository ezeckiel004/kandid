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
import { ApiError, api, apiEnabled, getApiToken, setApiToken } from "@/lib/api";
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

const EMPTY_PROFILE: Profile = {
  name: "",
  email: "",
  city: "",
  targetRole: "",
  headline: "",
  phone: "",
  skills: "",
  experience: "",
  education: "",
  languages: "",
  cvSummary: "",
};

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(
    apiEnabled ? [] : DEMO_APPLICATIONS,
  );
  const [profile, setProfileState] = useState<Profile>(apiEnabled ? EMPTY_PROFILE : DEMO_PROFILE);
  const [preferences, setPreferencesState] = useState<Preferences>({
    theme: "light",
    notifications: true,
    weeklyDigest: false,
  });
  const [focus, setFocus] = useState<Focus>("tous");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Retire les anciennes données de démonstration (noms, entreprises) du navigateur.
    storage.purgeLegacyDemo();

    if (!apiEnabled) {
      setApplications(storage.loadApplications());
      setProfileState(storage.loadProfile());
      setPreferencesState(storage.loadPreferences());
      setHydrated(true);
      return;
    }

    if (!getApiToken()) {
      setApplications([]);
      setHydrated(true);
      return;
    }

    void (async () => {
      try {
        const me = await api.me();
        const list = await api.listApplications();
        if (cancelled) return;
        setProfileState(me.profile);
        setPreferencesState(me.preferences);
        setApplications(list.applications);
      } catch (error) {
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          setApiToken(null);
          storage.signOut();
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!apiEnabled) storage.saveApplications(applications);
  }, [applications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (!apiEnabled) storage.saveProfile(profile);
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (!apiEnabled) storage.savePreferences(preferences);
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences, hydrated]);

  const addApplication = useCallback((application: Omit<Application, "id">) => {
    if (!apiEnabled) {
      const id = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setApplications((current) => [{ ...application, id }, ...current]);
      return;
    }

    const tempId = `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setApplications((current) => [{ ...application, id: tempId }, ...current]);
    void api
      .createApplication(application)
      .then(({ application: saved }) => {
        setApplications((current) =>
          current.map((item) => (item.id === tempId ? saved : item)),
        );
      })
      .catch(() => {
        setApplications((current) => current.filter((item) => item.id !== tempId));
      });
  }, []);

  const updateApplication = useCallback(
    (id: string, changes: Partial<Omit<Application, "id">>) => {
      setApplications((current) =>
        current.map((application) =>
          application.id === id ? { ...application, ...changes } : application,
        ),
      );

      if (!apiEnabled || id.startsWith("tmp-")) return;
      void api.updateApplication(id, changes).catch(() => {
        void api
          .listApplications()
          .then(({ applications: list }) => setApplications(list))
          .catch(() => undefined);
      });
    },
    [],
  );

  const updateStatus = useCallback(
    (id: string, status: ApplicationStatus) => {
      updateApplication(id, { status });
    },
    [updateApplication],
  );

  const deleteApplication = useCallback((id: string) => {
    if (!apiEnabled) {
      setApplications((current) => current.filter((application) => application.id !== id));
      return;
    }

    let removed: Application | undefined;
    setApplications((current) => {
      removed = current.find((application) => application.id === id);
      return current.filter((application) => application.id !== id);
    });

    if (id.startsWith("tmp-")) return;
    void api.deleteApplication(id).catch(() => {
      if (!removed) return;
      const restore = removed;
      setApplications((current) =>
        current.some((application) => application.id === id) ? current : [restore, ...current],
      );
    });
  }, []);

  const resetDemo = useCallback(() => {
    if (!apiEnabled) {
      setApplications(storage.resetApplications());
      return;
    }
    void api
      .listApplications()
      .then(({ applications: list }) => setApplications(list))
      .catch(() => undefined);
  }, []);

  const setProfile = useCallback((next: Profile) => {
    setProfileState(next);
    if (apiEnabled && getApiToken()) {
      void api.updateProfile(next).catch(() => undefined);
    }
  }, []);

  const setPreferences = useCallback((next: Preferences) => {
    setPreferencesState(next);
    if (apiEnabled && getApiToken()) {
      void api.updatePreferences(next).catch(() => undefined);
    }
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
