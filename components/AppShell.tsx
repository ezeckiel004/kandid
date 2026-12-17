"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Briefcase,
  Download,
  LayoutDashboard,
  Layers,
  LogOut,
  Plus,
  Search,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import {
  AppStateProvider,
  FOCUS_LABELS,
  initials,
  useAppState,
  type Focus,
} from "./AppStateProvider";
import { Logo } from "./Logo";
import { ShellSearchContext } from "./shell-search";
import { storage } from "@/lib/storage";
import { daysUntil } from "@/lib/format";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/dashboard/candidatures", label: "Candidatures", icon: Briefcase },
  { href: "/dashboard/assistant", label: "Assistant IA", icon: Sparkles },
  { href: "/dashboard/parametres", label: "Paramètres", icon: Settings },
];

const FOCUS_OPTIONS: { value: Focus; label: string }[] = [
  { value: "tous", label: "Tous" },
  { value: "emploi", label: "Emploi" },
  { value: "bourses", label: "Bourses" },
];

function ProfileMenu({ align }: { align: "rail" | "top" }) {
  const { focus, setFocus, profile } = useAppState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const signOut = () => {
    setOpen(false);
    storage.signOut();
    router.push("/");
  };

  return (
    <div className={`kb-profile kb-profile-${align}`} ref={ref}>
      <button
        type="button"
        className="kb-ava-btn"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Profil de ${profile.name}`}
        title={profile.name}
      >
        <span className="kb-ava">{initials(profile.name)}</span>
      </button>

      {open ? (
        <div className="kb-menu" role="menu">
          <div className="kb-menu-head">
            <strong>{profile.name}</strong>
            <small>{profile.email}</small>
          </div>
          <div className="kb-menu-label">Profil de suivi</div>
          {FOCUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={focus === option.value}
              className={focus === option.value ? "selected" : ""}
              onClick={() => {
                setFocus(option.value);
                setOpen(false);
              }}
            >
              <Layers size={14} />
              {FOCUS_LABELS[option.value]}
            </button>
          ))}
          <div className="kb-menu-sep" />
          <Link
            href="/dashboard/parametres"
            className="kb-menu-item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <Settings size={14} />
            Gérer mon profil
          </Link>
          <button type="button" role="menuitem" onClick={signOut}>
            <LogOut size={14} />
            Se déconnecter
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { applications, focus, setFocus, profile } = useAppState();
  const [query, setQuery] = useState("");

  const isHome = pathname === "/dashboard";

  useEffect(() => {
    setQuery("");
  }, [pathname]);

  const hasAlerts = applications.some((application) => {
    if (application.status === "offre" || application.status === "refus") return false;
    const deadlineDays = daysUntil(application.deadline);
    const followDays = daysUntil(application.nextFollowUp);
    const deadlineSoon = deadlineDays !== null && deadlineDays <= 3;
    const followSoon = followDays !== null && followDays <= 3;
    return deadlineSoon || followSoon;
  });

  const exportData = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), profile, applications }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "kandid-dossiers.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <ShellSearchContext.Provider value={{ query, setQuery }}>
      <div className="app-shell">
        <header className="kb-top">
          <span className="kb-mobile-brand">
            <Logo href="/dashboard" />
          </span>

          <nav className="kb-tabs" aria-label="Navigation principale">
            {NAV.slice(0, 3).map((item) => {
              const Icon = item.icon;
              const active = item.href === "/dashboard" ? isHome : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`kb-tab${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={16} strokeWidth={2} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <label className="kb-search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !isHome) router.push("/dashboard");
              }}
              placeholder={isHome ? "Rechercher un poste, une ville…" : "Rechercher un dossier…"}
              aria-label="Rechercher un dossier"
            />
            {query ? (
              <button
                type="button"
                className="kb-search-clear"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
              >
                <X size={13} />
              </button>
            ) : null}
          </label>

          <div className="kb-focus" role="group" aria-label="Profil de suivi">
            {FOCUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={focus === option.value ? "active" : ""}
                aria-pressed={focus === option.value}
                onClick={() => setFocus(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="kb-top-actions">
            <Link
              href="/dashboard/candidatures"
              className="kb-icon-btn"
              aria-label="Voir les dossiers à traiter"
              title="Notifications"
            >
              <Bell size={16} />
              {hasAlerts ? <span className="kb-dot" /> : null}
            </Link>
            <Link
              href="/dashboard/parametres"
              className="kb-icon-btn kb-gear"
              aria-label="Paramètres"
              title="Paramètres"
            >
              <Settings size={16} />
            </Link>
            <button type="button" className="kb-export" onClick={exportData}>
              <Download size={14} />
              Exporter
            </button>
            <Link href="/dashboard/candidatures" className="kb-new">
              <Plus size={15} />
              Nouvelle candidature
            </Link>
            <span className="kb-mobile-profile">
              <ProfileMenu align="top" />
            </span>
          </div>
        </header>

        <div className="kb-body">
          <aside className="kb-rail" aria-label="Barre latérale">
            <Link href="/dashboard" className="kb-logo" aria-label="Kandid — Tableau de bord">
              K<span>.</span>
            </Link>

            <nav className="kb-rail-nav" aria-label="Sections">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard" ? isHome : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`kb-rail-link${active ? " active" : ""}`}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                  >
                    <Icon size={19} strokeWidth={1.9} />
                  </Link>
                );
              })}
            </nav>

            <div className="kb-rail-profile">
              <ProfileMenu align="rail" />
            </div>
          </aside>

          <main className="content">{children}</main>
        </div>
      </div>
    </ShellSearchContext.Provider>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppStateProvider>
      <Shell>{children}</Shell>
    </AppStateProvider>
  );
}
