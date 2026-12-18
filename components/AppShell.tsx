"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  BellRing,
  Briefcase,
  CalendarDays,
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
import { CvUploader } from "./CvUploader";
import { Logo } from "./Logo";
import { ShellSearchContext } from "./shell-search";
import { hasCv } from "@/lib/cv";
import { storage } from "@/lib/storage";
import { daysUntil } from "@/lib/format";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  /** Onglet affiché dans la barre haute. */
  tab?: boolean;
  /** Entrée affichée dans la barre du bas sur mobile (5 maximum). */
  mobile?: boolean;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, tab: true, mobile: true },
  { href: "/dashboard/candidatures", label: "Candidatures", icon: Briefcase, tab: true, mobile: true },
  { href: "/dashboard/calendrier", label: "Calendrier", icon: CalendarDays, tab: true, mobile: true },
  { href: "/dashboard/relances", label: "Relances", icon: BellRing, tab: true, mobile: true },
  { href: "/dashboard/statistiques", label: "Statistiques", icon: BarChart3 },
  { href: "/dashboard/assistant", label: "Assistant IA", icon: Sparkles, tab: true, mobile: true },
  { href: "/dashboard/parametres", label: "Paramètres", icon: Settings },
];

const TABS = NAV.filter((item) => item.tab);
const RAIL = NAV;
const MOBILE_NAV = NAV.filter((item) => item.mobile);

const FOCUS_OPTIONS: { value: Focus; label: string }[] = [
  { value: "tous", label: "Tous" },
  { value: "emploi", label: "Emploi" },
  { value: "bourses", label: "Bourses" },
];

function isActivePath(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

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
        {align === "rail" ? (
          <span className="kb-ava-meta">
            <strong>{profile.name}</strong>
            <small>{profile.targetRole || profile.email}</small>
          </span>
        ) : null}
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
              <Layers size={14} aria-hidden="true" />
              {FOCUS_LABELS[option.value]}
            </button>
          ))}
          <div className="kb-menu-sep" />
          <Link
            href="/dashboard/statistiques"
            className="kb-menu-item kb-menu-extra"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <BarChart3 size={14} aria-hidden="true" />
            Statistiques
          </Link>
          <Link
            href="/dashboard/calendrier"
            className="kb-menu-item kb-menu-extra"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <CalendarDays size={14} aria-hidden="true" />
            Calendrier
          </Link>
          <Link
            href="/dashboard/parametres"
            className="kb-menu-item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <Settings size={14} aria-hidden="true" />
            Gérer mon profil
          </Link>
          <button type="button" role="menuitem" onClick={signOut}>
            <LogOut size={14} aria-hidden="true" />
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
  const { applications, focus, setFocus, profile, hydrated } = useAppState();
  const [query, setQuery] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  const isHome = pathname === "/dashboard";

  useEffect(() => {
    setQuery("");
  }, [pathname]);

  useEffect(() => {
    setSignedIn(storage.isSignedIn());
  }, []);

  const needsCv = hydrated && signedIn && !hasCv(profile);

  if (needsCv) {
    const signOut = () => {
      storage.signOut();
      router.push("/");
    };
    return (
      <div className="cv-gate">
        <div className="cv-gate-card">
          <span className="cv-gate-tag">Dernière étape</span>
          <h1>Ajoutez votre CV pour continuer</h1>
          <p>
            Votre assistant a besoin de votre CV pour remplir votre profil : formation,
            expériences, compétences et langues. Sans lui, il vous posera des questions que votre
            CV contient déjà. L&apos;import est obligatoire.
          </p>
          <CvUploader label="Analyser mon CV et continuer" />
          <button type="button" className="link-btn" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  const alertCount = applications.filter((application) => {
    if (application.status === "offre" || application.status === "refus") return false;
    const deadlineDays = daysUntil(application.deadline);
    const followDays = daysUntil(application.nextFollowUp);
    const deadlineSoon = deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 3;
    const followSoon = followDays !== null && followDays <= 3;
    return deadlineSoon || followSoon;
  }).length;

  const overdueFollowCount = applications.filter((application) => {
    if (
      application.status === "offre" ||
      application.status === "refus" ||
      application.status === "relancee"
    ) {
      return false;
    }
    const days = daysUntil(application.nextFollowUp);
    return days !== null && days < 0;
  }).length;

  const exportData = () => {
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), profile, applications },
      null,
      2,
    );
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
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`kb-tab${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={15} strokeWidth={2} aria-hidden="true" />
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
              placeholder={isHome ? "Poste, ville, organisme…" : "Rechercher un dossier…"}
              aria-label="Rechercher un dossier"
            />
            {query ? (
              <button
                type="button"
                className="kb-search-clear"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
              >
                <X size={13} aria-hidden="true" />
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
              href="/dashboard/calendrier"
              className="kb-icon-btn"
              aria-label={
                alertCount > 0
                  ? `Notifications : ${alertCount} échéance${alertCount > 1 ? "s" : ""} proche${alertCount > 1 ? "s" : ""}`
                  : "Notifications : aucune échéance proche"
              }
              title="Notifications"
            >
              <Bell size={16} aria-hidden="true" />
              {alertCount > 0 ? (
                <span className="kb-count" aria-hidden="true">
                  {alertCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/dashboard/parametres"
              className="kb-icon-btn kb-gear"
              aria-label="Paramètres"
              title="Paramètres"
            >
              <Settings size={16} aria-hidden="true" />
            </Link>
            <button type="button" className="kb-export" onClick={exportData} title="Exporter les dossiers en JSON">
              <Download size={14} aria-hidden="true" />
              <span>Exporter</span>
            </button>
            <Link href="/dashboard/candidatures" className="kb-new">
              <Plus size={15} aria-hidden="true" />
              <span>Ajouter</span>
            </Link>
            <span className="kb-mobile-profile">
              <ProfileMenu align="top" />
            </span>
          </div>
        </header>

        <div className="kb-body">
          <aside className="kb-rail" aria-label="Barre latérale">
            <Link href="/dashboard" className="kb-logo" aria-label="Kandid — Tableau de bord">
              Kandid<span>.</span>
            </Link>

            <span className="kb-rail-cap">Navigation</span>

            <nav className="kb-rail-nav" aria-label="Sections">
              {RAIL.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`kb-rail-link${active ? " active" : ""}`}
                    aria-label={
                      item.href === "/dashboard/relances" && overdueFollowCount > 0
                        ? `${item.label} — ${overdueFollowCount} en retard`
                        : item.label
                    }
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                  >
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                    <span className="kb-rail-label">{item.label}</span>
                    {item.href === "/dashboard/relances" && overdueFollowCount > 0 ? (
                      <span className="kb-rail-count" aria-hidden="true">
                        {overdueFollowCount}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="kb-rail-promo">
              <span className="kb-rail-promo-ico" aria-hidden="true">
                <Sparkles size={16} />
              </span>
              <strong>Assistant IA</strong>
              <p>Lettres de motivation et entretiens prêts en quelques secondes.</p>
              <Link href="/dashboard/assistant">Essayer l&apos;assistant</Link>
            </div>

            <div className="kb-rail-profile">
              <ProfileMenu align="rail" />
            </div>
          </aside>

          <main className="content">{children}</main>
        </div>

        <nav className="kb-bottom-nav" aria-label="Navigation mobile">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`kb-bottom-link${active ? " active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.href === "/dashboard" ? "Accueil" : item.label.replace(" IA", "")}</span>
              </Link>
            );
          })}
        </nav>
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
