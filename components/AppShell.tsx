"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { AppStateProvider, FOCUS_LABELS, initials, useAppState, type Focus } from "./AppStateProvider";
import { Logo } from "./Logo";
import { storage } from "@/lib/storage";
import type { ApplicationType } from "@/lib/types";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/dashboard/candidatures", label: "Candidatures", icon: Briefcase },
  { href: "/dashboard/assistant", label: "Assistant IA", icon: Sparkles },
  { href: "/dashboard/parametres", label: "Paramètres", icon: Settings },
];

const DEFAULT_PAGE = { title: "Tableau de bord", crumb: "Vue d'ensemble de vos candidatures" };

const PAGE_TITLES: Record<string, { title: string; crumb: string }> = {
  "/dashboard": { title: "Tableau de bord", crumb: "Vue d'ensemble de vos candidatures" },
  "/dashboard/candidatures": { title: "Candidatures", crumb: "Emplois, bourses et programmes" },
  "/dashboard/assistant": { title: "Assistant IA", crumb: "Lettres, entretiens et analyses" },
  "/dashboard/parametres": { title: "Paramètres", crumb: "Profil et préférences" },
};

const FOCUS_OPTIONS: Focus[] = ["tous", "emploi", "bourses"];

function ProfileSelector() {
  const { focus, setFocus, profile } = useAppState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="profile-select" ref={ref}>
      <button
        type="button"
        className="select-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="avatar">{initials(profile.name)}</span>
        <span className="who">
          <strong>{profile.name}</strong>
          <small>{FOCUS_LABELS[focus]}</small>
        </span>
        <ChevronDown size={15} color="var(--muted)" />
      </button>

      {open ? (
        <div className="profile-menu" role="menu">
          <div className="menu-label">Profil de suivi</div>
          {FOCUS_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              role="menuitem"
              className={option === focus ? "selected" : ""}
              onClick={() => {
                setFocus(option);
                setOpen(false);
              }}
            >
              <Layers size={14} />
              {FOCUS_LABELS[option]}
            </button>
          ))}
          <div className="sep" />
          <Link
            href="/dashboard/parametres"
            className="menu-item"
            onClick={() => setOpen(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 10px",
              borderRadius: 9,
              fontSize: 13,
              color: "var(--text-soft)",
            }}
          >
            <Settings size={14} />
            Gérer mon profil
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { applications, profile } = useAppState();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const page = PAGE_TITLES[pathname] ?? DEFAULT_PAGE;
  const firstName = profile.name.split(" ")[0] || profile.name;
  const crumb = pathname === "/dashboard" ? `Bonjour ${firstName} · ${page.crumb}` : page.crumb;

  const activeOrgs = useMemo(() => {
    const seen = new Map<string, { name: string; type: ApplicationType; label: string }>();
    for (const application of applications) {
      if (application.status === "offre" || application.status === "refus") continue;
      if (seen.has(application.organisation)) continue;
      seen.set(application.organisation, {
        name: application.organisation,
        type: application.type,
        label: initials(application.organisation),
      });
    }
    return [...seen.values()];
  }, [applications]);

  const stacked = activeOrgs.slice(0, 4);
  const moreOrgs = Math.max(0, activeOrgs.length - stacked.length);

  const signOut = () => {
    storage.signOut();
    router.push("/");
  };

  return (
    <div className="app-shell">
      {menuOpen ? (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      ) : null}

      <aside className={`sidebar${menuOpen ? " open" : ""}`} aria-label="Barre latérale">
        <div className="side-head">
          <Logo href="/dashboard" />
          <button
            type="button"
            className="icon-btn hamburger side-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="side-profile">
          <span className="side-avatar-ring">
            <span className="side-avatar">{initials(profile.name)}</span>
          </span>
          <strong>{profile.name}</strong>
          <small>{profile.email}</small>
        </div>

        <nav className="side-nav" aria-label="Navigation principale">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`side-link${active ? " active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.href === "/dashboard/candidatures" ? (
                  <span className="count">{applications.length}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="side-foot">
          <div className="side-active">
            <div className="side-active-head">
              <span className="side-foot-label">Dossiers actifs</span>
              <button
                type="button"
                className="icon-btn side-logout"
                onClick={signOut}
                aria-label="Se déconnecter"
                title="Se déconnecter"
              >
                <LogOut size={14} />
              </button>
            </div>
            <div className="side-stack">
              {stacked.map((org) => (
                <span key={org.name} className={`side-chip ${org.type}`} title={org.name}>
                  {org.label}
                </span>
              ))}
              {moreOrgs > 0 ? <span className="side-chip more">+{moreOrgs}</span> : null}
              {stacked.length === 0 ? (
                <span className="side-stack-empty">Aucun dossier en cours</span>
              ) : null}
            </div>
          </div>

          <div className="side-journey" aria-hidden="true">
            <svg viewBox="0 0 220 124" focusable="false">
              <defs>
                <pattern id="side-dots" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="1.3" cy="1.3" r="1" fill="rgba(244,245,239,0.2)" />
                </pattern>
              </defs>
              <rect width="220" height="124" fill="url(#side-dots)" />
              <path
                d="M18 96 C 58 38, 136 28, 202 58"
                fill="none"
                stroke="rgba(198,240,60,0.3)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M18 96 C 58 38, 136 28, 202 58"
                fill="none"
                stroke="#c6f03c"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M40 112 C 92 84, 152 86, 200 102"
                fill="none"
                stroke="rgba(198,240,60,0.42)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="2 6"
              />
              <circle cx="18" cy="96" r="6.5" fill="#101812" stroke="#c6f03c" strokeWidth="2.4" />
              <circle cx="18" cy="96" r="2.2" fill="#c6f03c" />
              <circle cx="202" cy="58" r="6.5" fill="#c6f03c" />
              <circle cx="202" cy="58" r="2.3" fill="#101812" />
            </svg>
            <span className="side-journey-icon">
              <Send size={13} strokeWidth={2.2} />
            </span>
            <span className="side-journey-tag left">Envoi</span>
            <span className="side-journey-tag right">Réponse</span>
          </div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn hamburger"
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={18} />
          </button>
          <div>
            <h1>{page.title}</h1>
            <div className="crumb">{crumb}</div>
          </div>
          <div className="topbar-right">
            <button type="button" className="icon-btn hide-sm" aria-label="Notifications">
              <Bell size={17} />
            </button>
            <ProfileSelector />
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppStateProvider>
      <Shell>{children}</Shell>
    </AppStateProvider>
  );
}
