"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { AppStateProvider, FOCUS_LABELS, initials, useAppState, type Focus } from "./AppStateProvider";
import { Logo } from "./Logo";
import { storage } from "@/lib/storage";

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
  const { applications, profile, resetDemo } = useAppState();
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

  const signOut = () => {
    storage.signOut();
    resetDemo();
    router.push("/");
  };

  return (
    <div className="app-shell">
      {menuOpen ? (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      ) : null}

      <aside className={`sidebar${menuOpen ? " open" : ""}`}>
        <div className="sidebar-head">
          <Logo href="/dashboard" />
          <button
            type="button"
            className="icon-btn hamburger"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={17} />
          </button>
        </div>

        <div className="side-label">Navigation</div>
        <nav style={{ display: "grid", gap: 4 }} aria-label="Navigation principale">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`side-link${active ? " active" : ""}`}>
                <Icon size={17} strokeWidth={1.9} />
                {item.label}
                {item.href === "/dashboard/candidatures" ? (
                  <span className="count">{applications.length}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="side-card">
            <b>Conseil de la semaine</b>
            <p>
              Relancez une candidature après 7 jours sans réponse. Un message court et précis suffit.
            </p>
            <Link href="/dashboard/assistant">Demander à l&apos;assistant →</Link>
          </div>

          <div className="side-user">
            <span className="avatar">{initials(profile.name)}</span>
            <div style={{ minWidth: 0 }}>
              <strong>{profile.name}</strong>
              <small>{profile.city}</small>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={signOut}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              style={{ marginLeft: "auto", width: 32, height: 32 }}
            >
              <LogOut size={15} />
            </button>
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
            <div className="crumb">{page.crumb}</div>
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
