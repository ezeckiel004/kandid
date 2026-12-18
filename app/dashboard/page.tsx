"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/components/AppStateProvider";
import { useShellSearch } from "@/components/shell-search";
import {
  buildMonths,
  OverviewChart,
  Sparkline,
  type MonthPointX,
  type SparkTone,
} from "@/components/DashboardCharts";
import { addDays, capitalize, orgInitials, sameDay, shortDayMonth, startOfWeek } from "@/lib/board";
import {
  computeStats,
  daysUntil,
  formatDate,
  formatMonthLong,
  parseDate,
  relativeDeadline,
} from "@/lib/format";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type Application,
  type ApplicationStatus,
  type ApplicationType,
} from "@/lib/types";

const WEEKDAYS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const TYPES: ApplicationType[] = ["emploi", "bourse", "programme"];
const TYPE_COLORS: Record<ApplicationType, string> = {
  emploi: "#2F5BFF",
  bourse: "#D4F53C",
  programme: "#0B1A5C",
};

interface DonutPart {
  key: string;
  label: string;
  value: number;
  color: string;
}

function Donut({ parts, total }: { parts: DonutPart[]; total: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const visible = parts.filter((part) => part.value > 0);
  const gap = visible.length > 1 ? 3 : 0;
  let offset = 0;

  return (
    <div className="kb-dh-donut">
      <svg
        viewBox="0 0 150 150"
        role="img"
        aria-label={`Répartition par type : ${parts
          .map((part) => `${part.label} ${part.value}`)
          .join(", ")}`}
      >
        <circle cx="75" cy="75" r={radius} fill="none" stroke="#eef1f6" strokeWidth="18" />
        {total > 0
          ? visible.map((part) => {
              const length = (part.value / total) * circumference;
              const dash = Math.max(length - gap, 2);
              const node = (
                <circle
                  key={part.key}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={part.color}
                  strokeWidth="18"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 75 75)"
                />
              );
              offset += length;
              return node;
            })
          : null}
        <text x="75" y="72" textAnchor="middle" className="kb-dh-donut-num">
          {total}
        </text>
        <text x="75" y="90" textAnchor="middle" className="kb-dh-donut-lbl">
          dossier{total > 1 ? "s" : ""}
        </text>
      </svg>
      <ul className="kb-dh-legend">
        {parts.map((part) => (
          <li key={part.key}>
            <i style={{ background: part.color }} aria-hidden="true" />
            <span>{part.label}</span>
            <strong>
              {part.value}
              <small>{total === 0 ? 0 : Math.round((part.value / total) * 100)} %</small>
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface AgendaEvent {
  key: string;
  kind: "deadline" | "follow";
  app: Application;
  iso: string;
}

function deadlineOrder(application: Application): number {
  const days = daysUntil(application.deadline);
  return days === null ? 10000 : days;
}

function useShellSearchQuery(): string {
  return useShellSearch()?.query ?? "";
}

export default function DashboardPage() {
  const { visibleApplications, profile, hydrated } = useAppState();
  const query = useShellSearchQuery();

  const [months, setMonths] = useState<6 | 12>(6);
  const [weekOffset, setWeekOffset] = useState(0);
  const [compactChart, setCompactChart] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setCompactChart(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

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

  const today = useMemo(() => new Date(), []);
  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const sentCount = filtered.filter((application) => application.sentDate !== null).length;
  const answered = stats.interviews + stats.offers + stats.refused;
  const emploiCount = filtered.filter((application) => application.type === "emploi").length;
  const otherCount = filtered.length - emploiCount;

  const last6 = useMemo(() => buildMonths(filtered, 6, today), [filtered, today]);
  const chartData = useMemo(() => buildMonths(filtered, months, today), [filtered, months, today]);
  const periodSent = chartData.reduce((sum, point) => sum + point.sent, 0);
  const bestMonth = chartData.reduce<MonthPointX | null>(
    (top, point) => (top === null || point.sent > top.sent ? point : top),
    null,
  );

  const priorities = useMemo(
    () =>
      filtered
        .filter((application) => application.status !== "offre" && application.status !== "refus")
        .sort((a, b) => deadlineOrder(a) - deadlineOrder(b))
        .slice(0, 4),
    [filtered],
  );

  const events = useMemo<AgendaEvent[]>(() => {
    const list: AgendaEvent[] = [];
    for (const application of filtered) {
      if (application.status === "offre" || application.status === "refus") continue;
      if (application.deadline) {
        list.push({ key: `${application.id}-d`, kind: "deadline", app: application, iso: application.deadline });
      }
      if (application.nextFollowUp) {
        list.push({ key: `${application.id}-f`, kind: "follow", app: application, iso: application.nextFollowUp });
      }
    }
    const sorted = [...list].sort((a, b) => a.iso.localeCompare(b.iso));
    const upcoming = sorted.filter((event) => (daysUntil(event.iso) ?? 0) >= 0);
    return (upcoming.length >= 4 ? upcoming : sorted).slice(0, 4);
  }, [filtered]);

  const nextStep = useMemo(
    () =>
      filtered
        .filter(
          (application) =>
            application.status !== "offre" && application.status !== "refus" && application.deadline,
        )
        .sort((a, b) => deadlineOrder(a) - deadlineOrder(b))[0] ?? null,
    [filtered],
  );

  const weekStart = useMemo(() => addDays(startOfWeek(today), weekOffset * 7), [today, weekOffset]);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const weekHasEvent = useMemo(() => {
    const list: string[] = [];
    for (const application of filtered) {
      if (application.status === "offre" || application.status === "refus") continue;
      if (application.deadline) list.push(application.deadline);
      if (application.nextFollowUp) list.push(application.nextFollowUp);
    }
    return list;
  }, [filtered]);

  const donutParts: DonutPart[] = useMemo(
    () =>
      TYPES.map((type) => ({
        key: type,
        label: TYPE_LABELS[type],
        value: filtered.filter((application) => application.type === type).length,
        color: TYPE_COLORS[type],
      })),
    [filtered],
  );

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
  const monthLabel = capitalize(formatMonthLong(weekStart.getMonth()));

  const kpis = [
    {
      key: "total",
      label: "Dossiers suivis",
      value: stats.total,
      icon: <Layers size={17} aria-hidden="true" />,
      ico: "dark",
      foot: `${emploiCount} emploi${emploiCount > 1 ? "s" : ""} · ${otherCount} bourse${otherCount > 1 ? "s" : ""} & programme${otherCount > 1 ? "s" : ""}`,
      tone: "lime" as SparkTone,
      spark: last6.map((point) => point.sent),
      dark: true,
    },
    {
      key: "sent",
      label: "Candidatures envoyées",
      value: sentCount,
      icon: <Send size={17} aria-hidden="true" />,
      ico: "royal",
      foot: `${stats.total === 0 ? 0 : Math.round((sentCount / stats.total) * 100)} % des dossiers`,
      tone: "royal" as SparkTone,
      spark: last6.map((point) => point.sent),
      dark: false,
    },
    {
      key: "interview",
      label: "Entretiens",
      value: stats.interviews,
      icon: <CheckCircle2 size={17} aria-hidden="true" />,
      ico: "navy",
      foot: `${stats.offers} offre${stats.offers > 1 ? "s" : ""} · ${stats.refused} refus`,
      tone: "navy" as SparkTone,
      spark: last6.map((point) => point.interviews),
      dark: false,
    },
    {
      key: "rate",
      label: "Taux de réponse",
      value: stats.responseRate,
      suffix: " %",
      icon: <ArrowUpRight size={17} aria-hidden="true" />,
      ico: "lime",
      foot: `${answered} réponse${answered > 1 ? "s" : ""} sur ${sentCount} envoi${sentCount > 1 ? "s" : ""}`,
      tone: "ink" as SparkTone,
      spark: last6.map((point) => point.answered),
      dark: false,
    },
  ];

  return (
    <div className="kb-dh">
      <header className="kb-dh-head">
        <div>
          <h1>Tableau de bord</h1>
          <p>
            Bonjour {firstName}, voici l&apos;avancement de vos candidatures et vos prochaines
            échéances.
          </p>
        </div>
        <Link href="/dashboard/candidatures" className="kb-dh-cta">
          <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
          Nouvelle candidature
        </Link>
      </header>

      <section className="kb-dh-kpis" aria-label="Indicateurs clés">
        {kpis.map((kpi) => (
          <article key={kpi.key} className={`kb-dh-kpi${kpi.dark ? " dark" : ""}`}>
            <div className="kb-dh-kpi-top">
              <span className="kb-dh-kpi-label">{kpi.label}</span>
              <span className={`kb-dh-kpi-ico ${kpi.ico}`}>{kpi.icon}</span>
            </div>
            <strong className="kb-dh-kpi-value">
              {kpi.value}
              {kpi.suffix ?? ""}
            </strong>
            <span className="kb-dh-kpi-foot">{kpi.foot}</span>
            <Sparkline values={kpi.spark} tone={kpi.tone} />
          </article>
        ))}
      </section>

      <div className="kb-dh-row">
        <section className="kb-dh-card" aria-label="Vue d'ensemble">
          <div className="kb-dh-card-head">
            <div>
              <h2>Vue d&apos;ensemble</h2>
              <p>Envoyées et échéances par mois · {months} derniers mois</p>
            </div>
            <div className="kb-dh-seg" role="group" aria-label="Période du graphique">
              <button
                type="button"
                className={months === 6 ? "active" : ""}
                aria-pressed={months === 6}
                onClick={() => setMonths(6)}
              >
                6 mois
              </button>
              <button
                type="button"
                className={months === 12 ? "active" : ""}
                aria-pressed={months === 12}
                onClick={() => setMonths(12)}
              >
                12 mois
              </button>
            </div>
          </div>

          <div className="kb-dh-chart-legend">
            <span>
              <i style={{ background: "#2f5bff" }} aria-hidden="true" />
              Envoyées
            </span>
            <span>
              <i style={{ background: "#0b1a5c" }} aria-hidden="true" />
              Échéances
            </span>
          </div>

          <OverviewChart data={chartData} compact={compactChart} />

          <div className="kb-dh-chart-foot">
            <span>
              <b>{periodSent}</b> candidature{periodSent > 1 ? "s" : ""} envoyée
              {periodSent > 1 ? "s" : ""} sur la période
            </span>
            <span>
              Meilleur mois : <b>{bestMonth && bestMonth.sent > 0 ? `${bestMonth.label} (${bestMonth.sent})` : "—"}</b>
            </span>
          </div>
        </section>

        <section className="kb-dh-card" aria-label="Répartition par type">
          <div className="kb-dh-card-head">
            <div>
              <h2>Par type de dossier</h2>
              <p>Emplois, bourses et programmes</p>
            </div>
            <Link href="/dashboard/statistiques" className="kb-dh-link">
              Détail
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <Donut parts={donutParts} total={filtered.length} />
        </section>
      </div>

      <div className="kb-dh-row kb-dh-row-3">
        <section className="kb-dh-card" aria-label="Dossiers prioritaires">
          <div className="kb-dh-card-head">
            <div>
              <h2>Dossiers prioritaires</h2>
              <p>Les échéances les plus proches</p>
            </div>
            <Link href="/dashboard/candidatures" className="kb-dh-link">
              Tout voir
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {priorities.length === 0 ? (
            <p className="kb-dh-empty">Aucun dossier en cours pour le moment.</p>
          ) : (
            <table className="kb-dh-table">
              <thead>
                <tr>
                  <th scope="col">Organisation</th>
                  <th scope="col">Statut</th>
                  <th scope="col">Échéance</th>
                </tr>
              </thead>
              <tbody>
                {priorities.map((application) => {
                  const days = daysUntil(application.deadline);
                  const late = days !== null && days < 0;
                  return (
                    <tr key={application.id}>
                      <td>
                        <span className="kb-dh-org">
                          <span className={`kb-dh-logo ${application.type}`}>
                            {orgInitials(application.organisation)}
                          </span>
                          <span className="kb-dh-org-txt">
                            <strong>{application.organisation}</strong>
                            <small>{application.role}</small>
                          </span>
                        </span>
                      </td>
                      <td>
                        <span className={`kb-dh-tag ${application.status}`}>
                          {STATUS_LABELS[application.status]}
                        </span>
                      </td>
                      <td>
                        <span className={`kb-dh-date${late ? " late" : ""}`}>
                          <strong>{application.deadline ? shortDayMonth(application.deadline) : "—"}</strong>
                          <small>
                            {application.deadline ? relativeDeadline(application.deadline) : "Sans date"}
                          </small>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="kb-dh-card" aria-label="Échéances et relances">
          <div className="kb-dh-card-head">
            <div>
              <h2>Échéances &amp; relances</h2>
              <p>Les prochains rendez-vous à ne pas manquer</p>
            </div>
            <Link href="/dashboard/calendrier" className="kb-dh-link">
              Agenda
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="kb-dh-empty">Aucune échéance enregistrée pour le moment.</p>
          ) : (
            <div className="kb-dh-events">
              {events.map((event) => {
                const days = daysUntil(event.iso);
                const late = days !== null && days < 0;
                return (
                  <Link
                    key={event.key}
                    href={event.kind === "deadline" ? "/dashboard/calendrier" : "/dashboard/relances"}
                    className="kb-dh-ev"
                  >
                    <span className={`kb-dh-ev-ico${event.kind === "follow" ? " follow" : ""}`} aria-hidden="true">
                      {event.kind === "deadline" ? <CalendarDays size={16} /> : <BellRing size={16} />}
                    </span>
                    <span className="kb-dh-ev-body">
                      <strong>{event.app.organisation}</strong>
                      <small>
                        {event.kind === "deadline" ? "Échéance" : "Relance"} · {event.app.role}
                      </small>
                    </span>
                    <span className={`kb-dh-ev-chip${late ? " late" : event.kind === "follow" ? " follow" : ""}`}>
                      {shortDayMonth(event.iso)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="kb-dh-card" aria-label="Cette semaine">
          <div className="kb-dh-card-head">
            <div>
              <h2>
                {monthLabel} {weekStart.getFullYear()}
              </h2>
              <p>Votre semaine en un coup d&apos;œil</p>
            </div>
            <div className="kb-dh-nav">
              <button
                type="button"
                className="kb-dh-round"
                aria-label="Semaine précédente"
                onClick={() => setWeekOffset((value) => value - 1)}
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="kb-dh-round"
                aria-label="Semaine suivante"
                onClick={() => setWeekOffset((value) => value + 1)}
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="kb-dh-week" role="list" aria-label="Jours de la semaine">
            {weekDays.map((day, index) => {
              const isToday = sameDay(day, today);
              const hasEvent = weekHasEvent.some((iso) => sameDay(parseDate(iso), day));
              return (
                <div
                  key={day.toISOString()}
                  role="listitem"
                  className={`kb-dh-day${isToday ? " today" : ""}${hasEvent ? " has-ev" : ""}`}
                  aria-label={`${WEEKDAYS[index] ?? ""} ${day.getDate()}`}
                >
                  <small>{WEEKDAYS[index]}</small>
                  <span>{day.getDate()}</span>
                  <i aria-hidden="true" />
                </div>
              );
            })}
          </div>

          {nextStep ? (
            <div className="kb-dh-next">
              <span className="kb-dh-next-k">Prochaine échéance</span>
              <strong>
                {nextStep.organisation} — {nextStep.role}
              </strong>
              <small>
                {nextStep.deadline ? formatDate(nextStep.deadline) : "Sans date"} ·{" "}
                {relativeDeadline(nextStep.deadline)}
              </small>
              <div className="kb-dh-next-actions">
                <Link href="/dashboard/assistant" className="kb-dh-next-btn">
                  <Sparkles size={13} aria-hidden="true" />
                  Préparer avec l&apos;IA
                </Link>
                <Link href="/dashboard/candidatures" className="kb-dh-next-link">
                  Voir le dossier
                </Link>
              </div>
            </div>
          ) : (
            <p className="kb-dh-empty">Aucune échéance à venir.</p>
          )}
        </section>
      </div>
    </div>
  );
}
