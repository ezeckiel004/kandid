"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  Briefcase,
  CalendarClock,
  ChevronDown,
  Filter,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ActivityChart } from "@/components/ActivityChart";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { Reveal } from "@/components/Reveal";
import { StatusBadge } from "@/components/StatusBadge";
import { useAppState } from "@/components/AppStateProvider";
import {
  computeStats,
  daysUntil,
  formatMonth,
  monthlyActivity,
  parseDate,
  relativeDeadline,
  sortByFollowUp,
  toISODate,
} from "@/lib/format";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  TYPE_LABELS,
  type Application,
  type ApplicationStatus,
  type ApplicationType,
} from "@/lib/types";

type SortKey = "echeance" | "envoi" | "relance";

const TYPE_FILTERS: ApplicationType[] = ["emploi", "bourse", "programme"];
const TICKET_LIMIT = 5;

function orgInitials(organisation: string): string {
  return organisation
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function shortDate(value: string | null): string {
  if (!value) return "—";
  const date = parseDate(value);
  const month = formatMonth(date.getMonth()).replace(".", "").toUpperCase();
  return `${String(date.getDate()).padStart(2, "0")} ${month}`;
}

function yearOf(value: string | null): string {
  return value ? String(parseDate(value).getFullYear()) : "";
}

function needsAction(application: Application): boolean {
  if (application.status === "offre" || application.status === "refus") return false;
  const deadlineDays = daysUntil(application.deadline);
  const followDays = daysUntil(application.nextFollowUp);
  const deadlineSoon = deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 7;
  const followSoon = followDays !== null && followDays <= 3;
  return deadlineSoon || followSoon;
}

function deadlineWeight(application: Application): number {
  const days = daysUntil(application.deadline);
  if (days === null) return 9000;
  if (days < 0) return 8000 + Math.abs(days);
  return days;
}

export default function DashboardPage() {
  const {
    visibleApplications,
    profile,
    applications,
    hydrated,
    loadError,
    reloadApplications,
    updateApplication,
  } = useAppState();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ApplicationType | "tous">("tous");
  const [sortBy, setSortBy] = useState<SortKey>("echeance");
  const [onlyAction, setOnlyAction] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const stats = useMemo(() => computeStats(visibleApplications), [visibleApplications]);
  const points = useMemo(() => monthlyActivity(visibleApplications), [visibleApplications]);
  const followUps = useMemo(
    () => sortByFollowUp(visibleApplications).slice(0, 4),
    [visibleApplications],
  );

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const list = visibleApplications.filter((application) => {
      if (typeFilter !== "tous" && application.type !== typeFilter) return false;
      if (onlyAction && !needsAction(application)) return false;
      if (!text) return true;
      return [application.organisation, application.role, application.location, application.notes]
        .join(" ")
        .toLowerCase()
        .includes(text);
    });
    const sorted = [...list];
    if (sortBy === "envoi") {
      sorted.sort((a, b) => (b.sentDate ?? "").localeCompare(a.sentDate ?? ""));
    } else if (sortBy === "relance") {
      sorted.sort((a, b) =>
        (a.nextFollowUp ?? "9999-12-31").localeCompare(b.nextFollowUp ?? "9999-12-31"),
      );
    } else {
      sorted.sort(
        (a, b) =>
          deadlineWeight(a) - deadlineWeight(b) ||
          (b.sentDate ?? "").localeCompare(a.sentDate ?? ""),
      );
    }
    return sorted;
  }, [visibleApplications, typeFilter, onlyAction, query, sortBy]);

  const tickets = filtered.slice(0, TICKET_LIMIT);
  const selected =
    filtered.find((application) => application.id === selectedId) ?? filtered[0] ?? null;
  const activeFilters = query.trim() !== "" || typeFilter !== "tous" || onlyAction;

  const changeStatus = async (application: Application, status: ApplicationStatus) => {
    setStatusError(null);
    try {
      const sentDate =
        !application.sentDate && status !== "brouillon"
          ? toISODate(new Date())
          : application.sentDate;
      await updateApplication(application.id, { status, sentDate });
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : "Impossible de modifier le statut. Réessayez.",
      );
    }
  };

  const resetFilters = () => {
    setQuery("");
    setTypeFilter("tous");
    setOnlyAction(false);
  };

  if (!hydrated || loadError) {
    return (
      <div className="glass card-block" style={{ textAlign: "center", padding: "48px 20px" }}>
        {!hydrated ? (
          <p className="muted small">Chargement de vos candidatures…</p>
        ) : (
          <>
            <h3 style={{ fontSize: 16 }}>Impossible de charger les candidatures</h3>
            <p className="muted small" style={{ marginTop: 8 }}>
              {loadError}
            </p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 18 }}
              onClick={() => void reloadApplications()}
            >
              Réessayer
            </button>
          </>
        )}
      </div>
    );
  }

  const monthNow = formatMonth(new Date().getMonth()).replace(".", "");
  const thisMonthCount = points[points.length - 1]?.total ?? 0;
  const selectedFollowDays = selected ? daysUntil(selected.nextFollowUp) : null;
  const followLate = selectedFollowDays !== null && selectedFollowDays < 0;

  return (
    <>
      <section className="kd-filter" aria-label="Recherche et filtres">
        <div className="kd-filter-row">
          <label className="kd-field">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un poste, une organisation, une ville…"
              aria-label="Rechercher un dossier"
            />
          </label>
          <span className="kd-pill kd-pill-info">
            <CalendarClock size={15} />
            6 derniers mois
          </span>
          <span className="kd-pill kd-pill-info">
            <Briefcase size={15} />
            {applications.length} dossiers
          </span>
        </div>

        <div className="kd-filter-row kd-filter-row-bottom">
          <div className="kd-tabs" role="group" aria-label="Filtrer par type">
            <button
              type="button"
              className={typeFilter === "tous" ? "active" : ""}
              aria-pressed={typeFilter === "tous"}
              onClick={() => setTypeFilter("tous")}
            >
              Tous
            </button>
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                type="button"
                className={typeFilter === type ? "active" : ""}
                aria-pressed={typeFilter === type}
                onClick={() => setTypeFilter(type)}
              >
                {TYPE_LABELS[type]}
              </button>
            ))}
          </div>
          <div className="kd-filter-actions">
            <Link href="/dashboard/assistant" className="kd-pill kd-pill-action">
              <Sparkles size={15} />
              Assistant IA
            </Link>
            <Link href="/dashboard/candidatures" className="kd-cta">
              <Plus size={15} />
              Nouvelle candidature
            </Link>
          </div>
        </div>
      </section>

      <section className="kd-kpis" aria-label="Chiffres clés">
        <div className="kd-kpi blue">
          <span className="kd-kpi-ico">
            <Briefcase size={16} strokeWidth={2} />
          </span>
          <div className="kd-kpi-body">
            <span className="kd-kpi-label">Total des candidatures</span>
            <span className="kd-kpi-value">
              <AnimatedCounter value={stats.total} />
            </span>
            <small>
              +{thisMonthCount} en {monthNow}
            </small>
          </div>
        </div>
        <div className="kd-kpi mint">
          <span className="kd-kpi-ico">
            <CalendarClock size={16} strokeWidth={2} />
          </span>
          <div className="kd-kpi-body">
            <span className="kd-kpi-label">En attente de réponse</span>
            <span className="kd-kpi-value">
              <AnimatedCounter value={stats.pending} />
            </span>
            <small>
              {stats.followUpsSoon} relance{stats.followUpsSoon > 1 ? "s" : ""} sous 7 jours
            </small>
          </div>
        </div>
        <div className="kd-kpi violet">
          <span className="kd-kpi-ico">
            <MessageSquare size={16} strokeWidth={2} />
          </span>
          <div className="kd-kpi-body">
            <span className="kd-kpi-label">Entretiens</span>
            <span className="kd-kpi-value">
              <AnimatedCounter value={stats.interviews} />
            </span>
            <small>sur {stats.total} dossiers suivis</small>
          </div>
        </div>
        <div className="kd-kpi lime">
          <span className="kd-kpi-ico">
            <TrendingUp size={16} strokeWidth={2} />
          </span>
          <div className="kd-kpi-body">
            <span className="kd-kpi-label">Taux de réponse</span>
            <span className="kd-kpi-value">
              <AnimatedCounter value={stats.responseRate} />
              <i>%</i>
            </span>
            <small>
              {stats.offers} offre{stats.offers > 1 ? "s" : ""} · {stats.refused} refus
            </small>
          </div>
        </div>
      </section>

      <div className="kd-results-head">
        <h2 className="kd-results-title">
          Résultats <span>({filtered.length})</span>
        </h2>
        <div className="kd-results-tools">
          <button
            type="button"
            className={`kd-tool-btn${onlyAction ? " active" : ""}`}
            aria-pressed={onlyAction}
            onClick={() => setOnlyAction((value) => !value)}
          >
            <Filter size={14} />
            À traiter
          </button>
          <label className="kd-sort">
            <span>Trier :</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortKey)}
              aria-label="Trier les dossiers"
            >
              <option value="echeance">Échéance</option>
              <option value="envoi">Envoi récent</option>
              <option value="relance">Relance</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </div>
      </div>

      <div className={`kd-grid${selected ? "" : " kd-grid-solo"}`}>
        <div className="kd-ticket-book">
          {tickets.length === 0 ? (
            <div className="kd-empty">
              <strong>Aucun dossier ne correspond</strong>
              <p>Modifiez votre recherche ou vos filtres pour retrouver vos candidatures.</p>
              {activeFilters ? (
                <button type="button" className="kd-tool-btn active" onClick={resetFilters}>
                  Réinitialiser les filtres
                </button>
              ) : null}
            </div>
          ) : (
            <>
              {tickets.map((application) => {
                const isSelected = selected?.id === application.id;
                const deadlineDays = daysUntil(application.deadline);
                const isUrgent = deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 7;
                const isLate = deadlineDays !== null && deadlineDays < 0;
                return (
                  <button
                    key={application.id}
                    type="button"
                    className={`kd-ticket${isSelected ? " selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(application.id);
                      setStatusError(null);
                    }}
                  >
                    <span className="kd-ticket-org">
                      <span className={`kd-org-logo ${application.type}`}>
                        {orgInitials(application.organisation)}
                      </span>
                      <span className="kd-ticket-org-text">
                        <strong>{application.organisation}</strong>
                        <small>{application.location}</small>
                      </span>
                    </span>

                    <span className="kd-ticket-when kd-when-sent">
                      <span className="kd-k">Envoi</span>
                      <strong>{shortDate(application.sentDate)}</strong>
                      <small>
                        {application.sentDate ? yearOf(application.sentDate) : "Brouillon"}
                      </small>
                    </span>

                    <span className="kd-ticket-mid">
                      <span className={`kd-ticket-type ${application.type}`}>
                        {TYPE_LABELS[application.type]}
                      </span>
                      <strong>{application.role}</strong>
                      <StatusBadge status={application.status} />
                    </span>

                    <span
                      className={`kd-ticket-when kd-when-deadline${
                        isUrgent || isLate ? " urgent" : ""
                      }`}
                    >
                      <span className="kd-k">Échéance</span>
                      <strong>{shortDate(application.deadline)}</strong>
                      <small>
                        {application.deadline
                          ? relativeDeadline(application.deadline)
                          : "Aucune date"}
                      </small>
                    </span>

                    <span className="kd-ticket-end">
                      <span className="kd-ticket-follow">
                        <span className="kd-k">Relance</span>
                        <strong>{shortDate(application.nextFollowUp)}</strong>
                      </span>
                      <span className="kd-ticket-btn">
                        Voir
                        <ArrowUpRight size={13} />
                      </span>
                    </span>
                  </button>
                );
              })}
              {filtered.length > TICKET_LIMIT ? (
                <Link href="/dashboard/candidatures" className="kd-ticket-more">
                  Voir les {filtered.length} dossiers
                  <ArrowUpRight size={14} />
                </Link>
              ) : null}
            </>
          )}
        </div>

        {selected ? (
          <aside
            key={selected.id}
            className="kd-detail"
            aria-label={`Détail de ${selected.organisation}`}
          >
            <div className="kd-detail-head">
              <div>
                <span className="kd-k">Envoi</span>
                <strong>{shortDate(selected.sentDate)}</strong>
                <small>
                  {selected.sentDate ? yearOf(selected.sentDate) : "Pas encore envoyé"}
                </small>
              </div>
              <div className="kd-detail-to">
                <span className="kd-k">Échéance</span>
                <strong>{shortDate(selected.deadline)}</strong>
                <small>
                  {selected.deadline ? relativeDeadline(selected.deadline) : "Aucune date"}
                </small>
              </div>
            </div>

            <div className="kd-map" aria-hidden="true">
              <svg viewBox="0 0 320 150" focusable="false">
                <defs>
                  <pattern id="kd-map-dots" width="9" height="9" patternUnits="userSpaceOnUse">
                    <circle cx="1.4" cy="1.4" r="1" fill="rgba(244,245,239,0.22)" />
                  </pattern>
                </defs>
                <rect width="320" height="150" fill="url(#kd-map-dots)" />
                <path
                  d="M44 104 C 100 32, 212 28, 274 64"
                  fill="none"
                  stroke="rgba(198,240,60,0.3)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M44 104 C 100 32, 212 28, 274 64"
                  fill="none"
                  stroke="#c6f03c"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M74 124 C 132 94, 208 98, 262 118"
                  fill="none"
                  stroke="rgba(198,240,60,0.42)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="2 6"
                />
                <circle cx="44" cy="104" r="7" fill="#101c16" stroke="#c6f03c" strokeWidth="2.4" />
                <circle cx="44" cy="104" r="2.4" fill="#c6f03c" />
                <circle cx="274" cy="64" r="7" fill="#c6f03c" />
                <circle cx="274" cy="64" r="2.6" fill="#101c16" />
              </svg>
              <span className="kd-map-plane">
                <Send size={13} strokeWidth={2.2} />
              </span>
              <span className="kd-map-label left">Votre envoi</span>
              <span className="kd-map-label right">Leur réponse</span>
            </div>

            <div className="kd-detail-app">
              <span className={`kd-org-logo ${selected.type}`}>
                {orgInitials(selected.organisation)}
              </span>
              <div>
                <strong>{selected.organisation}</strong>
                <small>{selected.role}</small>
              </div>
              <span className={`kd-detail-type ${selected.type}`}>
                {TYPE_LABELS[selected.type]}
              </span>
            </div>

            <div className="kd-detail-field">
              <span className="kd-k">Statut du dossier</span>
              <div className="kd-status-tabs" role="group" aria-label="Changer le statut du dossier">
                {STATUS_ORDER.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={selected.status === status ? "active" : ""}
                    aria-pressed={selected.status === status}
                    onClick={() => void changeStatus(selected, status)}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
              {statusError ? (
                <p className="kd-detail-error" role="alert">
                  {statusError}
                </p>
              ) : null}
            </div>

            <div className="kd-detail-track">
              <div className="kd-detail-track-head">
                <span className="kd-k">Relance prévue</span>
                <span className={`kd-detail-track-value${followLate ? " late" : ""}`}>
                  {selected.nextFollowUp
                    ? `${shortDate(selected.nextFollowUp)} · ${relativeDeadline(selected.nextFollowUp)}`
                    : "Aucune relance"}
                </span>
              </div>
              <div className="kd-track" aria-hidden="true">
                <span className="kd-track-handle start" />
                <span
                  className={`kd-track-handle end${followLate ? " late" : ""}${
                    selected.nextFollowUp ? "" : " off"
                  }`}
                />
              </div>
              <div className="kd-track-labels" aria-hidden="true">
                <span>Aujourd&apos;hui</span>
                <span>{selected.nextFollowUp ? shortDate(selected.nextFollowUp) : "—"}</span>
              </div>
            </div>

            <Link href="/dashboard/candidatures" className="kd-detail-link">
              Ouvrir le dossier
              <ArrowUpRight size={15} />
            </Link>
          </aside>
        ) : null}
      </div>

      <div className="kd-lower">
        <Reveal>
          <ActivityChart points={points} />
        </Reveal>
        <Reveal delay={0.06}>
          <div className="glass card-block kd-relances">
            <div className="card-head">
              <div>
                <h3>Prochaines relances</h3>
                <p>À ne pas laisser filer</p>
              </div>
              <Link
                href="/dashboard/candidatures"
                className="btn btn-ghost btn-sm"
                style={{ height: 30 }}
              >
                Tout voir
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="mini-list">
              {followUps.length === 0 ? (
                <div className="empty">Aucune relance planifiée.</div>
              ) : (
                followUps.map((application) => {
                  const date = application.nextFollowUp
                    ? parseDate(application.nextFollowUp)
                    : new Date();
                  const days = daysUntil(application.nextFollowUp);
                  const urgent = days !== null && days <= 3;
                  return (
                    <div className="mini-item" key={application.id}>
                      <div className={`when${urgent ? " urgent" : ""}`}>
                        <b>{date.getDate()}</b>
                        <small>{formatMonth(date.getMonth()).replace(".", "")}</small>
                      </div>
                      <div className="body">
                        <strong>{application.organisation}</strong>
                        <small>{application.role}</small>
                      </div>
                      <span className={`days${urgent ? " urgent" : ""}`}>
                        {relativeDeadline(application.nextFollowUp)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
