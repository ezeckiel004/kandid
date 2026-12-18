"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/components/AppStateProvider";
import { ArtAssistant, ArtOrganized, ArtPremium, ArtRelances } from "@/components/BoardArt";
import { useShellSearch } from "@/components/shell-search";
import {
  computeStats,
  daysUntil,
  formatDate,
  formatMonth,
  formatMonthLong,
  parseDate,
  relativeDeadline,
  toISODate,
} from "@/lib/format";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type Application,
  type ApplicationStatus,
} from "@/lib/types";

const DAY_SHORT = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const WEEK_LIMIT = 4;
const TASK_LIMIT = 3;

function orgInitials(organisation: string): string {
  return organisation
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function shortDayMonth(value: string | null): string {
  if (!value) return "—";
  const date = parseDate(value);
  return `${String(date.getDate()).padStart(2, "0")} ${formatMonth(date.getMonth()).replace(".", "")}`;
}

function startOfWeek(base: Date): Date {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return date;
}

function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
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
  if (days < 0) return 1000 + Math.abs(days);
  return days;
}

function followWeight(application: Application): number {
  const days = daysUntil(application.nextFollowUp);
  if (days === null) return 9000;
  if (days < 0) return 500 + Math.abs(days);
  return days;
}

function statusProgress(status: ApplicationStatus): number {
  switch (status) {
    case "brouillon":
      return 15;
    case "envoyee":
      return 35;
    case "relancee":
      return 55;
    case "entretien":
      return 75;
    case "offre":
      return 100;
    default:
      return 0;
  }
}

function Gauge({ pct, color }: { pct: number; color: string }) {
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <svg className="kb-gauge" viewBox="0 0 64 64" width="62" height="62" aria-hidden="true">
      <circle cx="32" cy="32" r={radius} fill="none" stroke="#E4E8F0" strokeWidth="6.5" />
      <circle
        cx="32"
        cy="32"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={`${(circumference * clamped) / 100} ${circumference}`}
        transform="rotate(-90 32 32)"
      />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="#0B0F14"
        letterSpacing="-0.04em"
      >
        {clamped}%
      </text>
    </svg>
  );
}

interface WeekEvent {
  iso: string;
  kind: "deadline" | "follow";
  app: Application;
}

export default function DashboardPage() {
  const { visibleApplications, profile, hydrated, updateApplication } = useAppState();
  const shellSearch = useShellSearch();
  const query = shellSearch?.query ?? "";

  const [weekOffset, setWeekOffset] = useState(0);
  const [statusError, setStatusError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return visibleApplications;
    return visibleApplications.filter((application) =>
      [application.organisation, application.role, application.location, application.notes]
        .join(" ")
        .toLowerCase()
        .includes(text),
    );
  }, [visibleApplications, query]);

  const active = useMemo(
    () => filtered.filter((application) => application.status !== "offre" && application.status !== "refus"),
    [filtered],
  );

  const byDeadline = useMemo(
    () => [...active].sort((a, b) => deadlineWeight(a) - deadlineWeight(b)),
    [active],
  );

  const nextApp = byDeadline[0] ?? null;
  const nextFollow =
    [...active].filter((application) => application.nextFollowUp !== null).sort((a, b) => followWeight(a) - followWeight(b))[0] ??
    null;
  const priority =
    [...active].filter(needsAction).sort((a, b) => deadlineWeight(a) - deadlineWeight(b))[0] ?? nextApp;
  const nextAfter = byDeadline.find((application) => application.id !== priority?.id) ?? null;
  const upcomingDeadlines = active.filter((application) => {
    const days = daysUntil(application.deadline);
    return days !== null && days >= 0;
  }).length;
  const todayTasks = byDeadline.slice(0, TASK_LIMIT);
  const stacked = active.slice(0, 2);

  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const sentCount = filtered.filter((application) => application.sentDate !== null).length;
  const answered = stats.interviews + stats.offers + stats.refused;
  const toHandle = active.filter(needsAction).length;
  const upToDatePct =
    active.length === 0 ? 100 : Math.round(((active.length - toHandle) / active.length) * 100);

  const today = useMemo(() => new Date(), []);
  const weekStart = useMemo(() => addDays(startOfWeek(today), weekOffset * 7), [today, weekOffset]);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const events = useMemo<WeekEvent[]>(() => {
    const list: WeekEvent[] = [];
    for (const application of active) {
      if (application.deadline) list.push({ iso: application.deadline, kind: "deadline", app: application });
      if (application.nextFollowUp)
        list.push({ iso: application.nextFollowUp, kind: "follow", app: application });
    }
    const start = weekStart.getTime();
    const end = addDays(weekStart, 7).getTime();
    return list
      .filter((event) => {
        const time = parseDate(event.iso).getTime();
        return time >= start && time < end;
      })
      .sort(
        (a, b) =>
          a.iso.localeCompare(b.iso) ||
          (a.kind === b.kind ? 0 : a.kind === "deadline" ? -1 : 1),
      );
  }, [active, weekStart]);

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

  if (!hydrated) {
    return (
      <div className="kb-board">
        <div className="kb-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <p className="kb-empty-line">Chargement de vos candidatures…</p>
        </div>
      </div>
    );
  }

  const firstName = profile.name.split(" ")[0] || profile.name;
  const priorityDays = priority ? daysUntil(priority.deadline) : null;
  const priorityUrgent = priorityDays !== null && priorityDays <= 7;
  const monthLabel = capitalize(formatMonthLong(weekStart.getMonth()));

  return (
    <div className="kb-board">
      <section className="kb-hero" aria-label="Accueil">
        <div className="kb-hero-copy">
          <h1 className="kb-greet">
            <span className="kb-greet-row">
              <span>Bonjour {firstName} !</span>
              {stacked.length > 0 ? (
                <span className="kb-hi-ava" aria-hidden="true">
                  {stacked.map((application) => (
                    <span key={application.id} className={`kb-ava ${application.type}`}>
                      {orgInitials(application.organisation)}
                    </span>
                  ))}
                </span>
              ) : null}
            </span>
            <span className="kb-greet-q">
              Que préparez‑vous <em>aujourd&apos;hui</em> ?
            </span>
          </h1>
          <p>
            Vos candidatures d&apos;emploi, de bourse et de programme, leurs relances et leurs
            échéances réunies au même endroit.
          </p>
        </div>

        <Link href="/dashboard/candidatures" className="kb-tile kb-tile-add" aria-label="Ajouter une candidature">
          <span className="kb-plus">
            <Plus size={20} strokeWidth={2.4} aria-hidden="true" />
          </span>
        </Link>

        <Link href="/dashboard/candidatures" className="kb-tile">
          <span className="kb-tile-art">
            <ArtOrganized />
          </span>
          <span className="kb-tile-text">
            <strong>Rester organisé</strong>
            <small>Tous vos dossiers au même endroit</small>
          </span>
        </Link>

        <Link href="/dashboard/relances" className="kb-tile">
          <span className="kb-tile-art">
            <ArtRelances />
          </span>
          <span className="kb-tile-text">
            <strong>Relances au bon moment</strong>
            <small>Chaque échéance a sa date</small>
          </span>
        </Link>

        <Link href="/dashboard/assistant" className="kb-tile">
          <span className="kb-tile-art">
            <ArtAssistant />
          </span>
          <span className="kb-tile-text">
            <strong>Assistant IA</strong>
            <small>Lettres et entretiens en quelques secondes</small>
          </span>
        </Link>
      </section>

      <div className="kb-row kb-row-main">
        <section className="kb-card kb-card-notif" aria-label="Échéances proches">
          <header className="kb-card-head">
            <h2>Échéances proches</h2>
            <Link href="/dashboard/calendrier" className="kb-head-link">
              Tout voir
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </header>

          {nextApp ? (
            <>
              <article className="kb-note kb-note-main">
                <div className="kb-note-top">
                  <span className="kb-note-title">
                    <i className="kb-ndot" />
                    Prochaine échéance
                  </span>
                  <MoreHorizontal size={16} className="kb-note-more" aria-hidden="true" />
                </div>
                <p className="kb-note-sub">
                  {nextApp.organisation} · {nextApp.role}
                </p>
                <div className="kb-note-meta">
                  <span>
                    <CalendarDays size={13} aria-hidden="true" />
                    {nextApp.deadline ? formatDate(nextApp.deadline) : "Sans date"}
                  </span>
                  <span>
                    <Clock size={13} aria-hidden="true" />
                    {relativeDeadline(nextApp.deadline)}
                  </span>
                </div>
                <div className="kb-note-side">
                  <button
                    type="button"
                    className="kb-mini-btn"
                    title="Marquer comme relancée"
                    aria-label={`Marquer ${nextApp.organisation} comme relancée`}
                    onClick={() => void changeStatus(nextApp, "relancee")}
                  >
                    <Send size={14} aria-hidden="true" />
                  </button>
                  <Link
                    href="/dashboard/candidatures"
                    className="kb-mini-btn"
                    title="Modifier le dossier"
                    aria-label={`Modifier ${nextApp.organisation}`}
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>

              {statusError ? (
                <p className="kb-detail-error" role="alert">
                  {statusError}
                </p>
              ) : null}

              {nextFollow ? (
                <Link href="/dashboard/relances" className="kb-note kb-note-follow">
                  <div className="kb-note-top">
                    <strong>Relance · {nextFollow.organisation}</strong>
                    <MoreHorizontal size={16} className="kb-note-more" aria-hidden="true" />
                  </div>
                  <p className="kb-note-sub">
                    Prévue le {formatDate(nextFollow.nextFollowUp)} ·{" "}
                    {relativeDeadline(nextFollow.nextFollowUp)}
                  </p>
                  <p className="kb-note-preview">
                    Bonjour, je me permets de revenir vers vous au sujet de ma candidature pour le
                    poste de {nextFollow.role.toLowerCase()}…
                  </p>
                </Link>
              ) : null}
            </>
          ) : (
            <p className="kb-empty-line">Aucune échéance en cours pour ces dossiers.</p>
          )}

          <div className="kb-notif-foot">
            <span>
              <i aria-hidden="true" />
              {upcomingDeadlines} échéance{upcomingDeadlines > 1 ? "s" : ""} à venir
            </span>
            <Link href="/dashboard/calendrier" className="kb-head-link">
              Calendrier
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="kb-card kb-card-prio" aria-label="Priorités">
          <header className="kb-card-head">
            <h2>Priorités</h2>
            <Link href="/dashboard/candidatures" className="kb-head-link">
              <Pencil size={13} aria-hidden="true" />
              Modifier
            </Link>
          </header>

          {priority ? (
            <article className="kb-prio">
              <div className="kb-prio-tags">
                <span>{STATUS_LABELS[priority.status]}</span>
                <span>{relativeDeadline(priority.deadline)}</span>
              </div>
              <div className="kb-prio-title-row">
                <strong>{priority.role}</strong>
                <span className={`kb-level${priorityUrgent ? " hot" : ""}`}>
                  {priorityUrgent ? "Urgent" : "À suivre"}
                </span>
              </div>
              {priority.notes ? <p className="kb-prio-note">{priority.notes}</p> : null}
              {nextAfter ? (
                <div className="kb-prio-next">
                  <span className="kb-prio-next-k">Ensuite</span>
                  <span className="kb-prio-next-v">
                    {nextAfter.organisation} · {relativeDeadline(nextAfter.deadline)}
                  </span>
                </div>
              ) : null}
              <div className="kb-prio-foot">
                <span className={`kb-chip-pill ${priority.type}`}>
                  {TYPE_LABELS[priority.type]}
                </span>
                <span className="kb-prio-org">
                  {priority.organisation}
                  <span className={`kb-ava sm ${priority.type}`} aria-hidden="true">
                    {orgInitials(priority.organisation)}
                  </span>
                </span>
              </div>
            </article>
          ) : (
            <p className="kb-empty-line">Aucun dossier en cours.</p>
          )}

          <Link href="/dashboard/candidatures" className="kb-add-line">
            <span className="kb-add-plus">
              <Plus size={15} aria-hidden="true" />
            </span>
            Ajouter une candidature
          </Link>
        </section>

        <section className="kb-card kb-card-cal" aria-label="Calendrier des échéances">
          <header className="kb-card-head kb-cal-head">
            <h2>
              {monthLabel} {weekStart.getFullYear()}
            </h2>
            <div className="kb-cal-nav">
              <button
                type="button"
                className="kb-round"
                aria-label="Semaine précédente"
                onClick={() => setWeekOffset((value) => value - 1)}
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="kb-round"
                aria-label="Semaine suivante"
                onClick={() => setWeekOffset((value) => value + 1)}
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="kb-week" role="list" aria-label="Jours de la semaine">
            {days.map((day, index) => {
              const isToday = sameDay(day, today);
              const hasEvent = events.some((event) => sameDay(parseDate(event.iso), day));
              return (
                <div
                  key={day.toISOString()}
                  role="listitem"
                  className={`kb-day${isToday ? " today" : ""}${hasEvent ? " has-ev" : ""}`}
                  aria-label={`${DAY_SHORT[index] ?? ""} ${day.getDate()}`}
                >
                  <small>{DAY_SHORT[index]}</small>
                  <span>{day.getDate()}</span>
                </div>
              );
            })}
          </div>

          <div className="kb-timeline">
            {events.length === 0 ? (
              <p className="kb-empty-line">Aucune échéance sur cette semaine.</p>
            ) : (
              events.slice(0, WEEK_LIMIT).map((event) => {
                const date = parseDate(event.iso);
                return (
                  <div className="kb-ev" key={`${event.app.id}-${event.kind}`}>
                    <div className="kb-ev-date">
                      <span>
                        {DAY_SHORT[(date.getDay() + 6) % 7]} {date.getDate()}{" "}
                        {formatMonth(date.getMonth()).replace(".", "")}
                      </span>
                      <i aria-hidden="true" />
                    </div>
                    <Link href="/dashboard/calendrier" className="kb-ev-row">
                      <span className={`kb-ev-ico ${event.kind}`} aria-hidden="true">
                        {event.kind === "deadline" ? (
                          <CalendarDays size={15} />
                        ) : (
                          <BellRing size={15} />
                        )}
                      </span>
                      <span className="kb-ev-body">
                        <strong>{event.app.organisation}</strong>
                        <small>
                          <i className={`kb-ev-dot ${event.kind}`} aria-hidden="true" />
                          {event.kind === "deadline" ? "Échéance" : "Relance"} · {event.app.role}
                        </small>
                      </span>
                      <MoreHorizontal size={15} className="kb-ev-more" aria-hidden="true" />
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <div className="kb-row kb-row-bottom">
        <section className="kb-card kb-tasks" aria-label="Dossiers du jour">
          <header className="kb-card-head kb-tasks-head">
            <div className="kb-tasks-title">
              <h2>Dossiers du jour</h2>
              {stacked.length > 0 ? (
                <span className="kb-ava-stack" aria-hidden="true">
                  {stacked.map((application) => (
                    <span key={application.id} className={`kb-ava sm ${application.type}`}>
                      {orgInitials(application.organisation)}
                    </span>
                  ))}
                </span>
              ) : null}
            </div>
            <div className="kb-tasks-tools">
              <Link
                href="/dashboard/assistant"
                className="kb-mini-btn"
                aria-label="Ouvrir l'assistant IA"
                title="Assistant IA"
              >
                <Sparkles size={14} aria-hidden="true" />
              </Link>
              <Link href="/dashboard/candidatures" className="kb-head-link">
                <Pencil size={13} aria-hidden="true" />
                Tout voir
              </Link>
            </div>
          </header>

          <div className="kb-task-list">
            {todayTasks.length === 0 ? (
              <p className="kb-empty-line">Aucun dossier à suivre pour le moment.</p>
            ) : (
              todayTasks.map((application) => {
                const pct = statusProgress(application.status);
                return (
                  <Link
                    key={application.id}
                    href="/dashboard/candidatures"
                    className="kb-task"
                  >
                    <span className="kb-task-name">
                      <strong>{application.organisation}</strong>
                      <small>{application.role}</small>
                    </span>
                    <span className="kb-task-meta">
                      <small>Statut</small>
                      <strong>{STATUS_LABELS[application.status]}</strong>
                    </span>
                    <span className="kb-task-prog">
                      <span className="kb-task-pct">{pct}%</span>
                      <span className="kb-bar" aria-hidden="true">
                        <i style={{ width: `${Math.max(pct, 4)}%` }} />
                      </span>
                    </span>
                    <span className="kb-task-end">
                      <span className={`kb-ava sm ${application.type}`} aria-hidden="true">
                        {orgInitials(application.organisation)}
                      </span>
                      <span className="kb-task-date">
                        <CalendarDays size={12} aria-hidden="true" />
                        {shortDayMonth(application.deadline)}
                      </span>
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        <aside className="kb-promo" aria-label="Assistant IA">
          <div className="kb-promo-art" aria-hidden="true">
            <ArtPremium />
          </div>
          <div className="kb-promo-body">
            <h2>Assistant IA</h2>
            <p>
              Lettres, analyses d&apos;offres et simulations d&apos;entretien, prêts en quelques
              secondes.
            </p>
            <Link href="/dashboard/assistant" className="kb-promo-btn">
              Essayer
            </Link>
          </div>
        </aside>

        <div className="kb-side">
          <div className="kb-gauges">
            <article className="kb-gauge-card" aria-label="Taux de réponse">
              <div className="kb-gauge-top">
                <Gauge pct={stats.responseRate} color="#2F5BFF" />
                <div className="kb-gauge-body">
                  <span className="kb-kicker royal">Taux de réponse</span>
                  <strong>Réponses</strong>
                </div>
              </div>
              <small>
                {answered} réponse{answered > 1 ? "s" : ""} sur {sentCount} dossier
                {sentCount > 1 ? "s" : ""} envoyé{sentCount > 1 ? "s" : ""}
              </small>
            </article>

            <article className="kb-gauge-card" aria-label="Dossiers à jour">
              <div className="kb-gauge-top">
                <Gauge pct={upToDatePct} color="#0B1A5C" />
                <div className="kb-gauge-body">
                  <span className="kb-kicker navy">Dossiers à jour</span>
                  <strong>Suivi</strong>
                </div>
              </div>
              <small>
                {toHandle} dossier{toHandle > 1 ? "s" : ""} à traiter cette semaine
              </small>
              <Link href="/dashboard/statistiques" className="kb-gauge-btn">
                Statistiques
              </Link>
            </article>
          </div>

          <article className="kb-card kb-next" aria-label="Prochaine étape">
            <header className="kb-card-head">
              <h2>Prochaine étape</h2>
              <Link href="/dashboard/candidatures" className="kb-head-link">
                <Pencil size={13} aria-hidden="true" />
                Modifier
              </Link>
            </header>

            {nextApp ? (
              <>
                <span className="kb-next-date">
                  <i aria-hidden="true" />
                  {nextApp.deadline ? formatDate(nextApp.deadline) : "Sans date"} ·{" "}
                  {relativeDeadline(nextApp.deadline)}
                </span>
                <p className="kb-next-text">
                  {nextApp.organisation} — {nextApp.role}
                  {nextApp.location ? `, ${nextApp.location}` : ""}
                </p>
                <div className="kb-next-actions">
                  <Link href="/dashboard/candidatures" className="kb-btn-soft">
                    Voir le dossier
                  </Link>
                  <Link href="/dashboard/assistant" className="kb-btn-royal">
                    Préparer
                  </Link>
                </div>
              </>
            ) : (
              <p className="kb-empty-line">Aucune échéance à venir.</p>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
