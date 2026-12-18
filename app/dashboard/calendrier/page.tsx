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
  List,
  LayoutGrid,
} from "lucide-react";
import { useAppState } from "@/components/AppStateProvider";
import { useShellSearch } from "@/components/shell-search";
import {
  DAY_SHORT,
  addDays,
  capitalize,
  isClosed,
  isOverdueFollow,
  longDate,
  sameDay,
  startOfWeek,
} from "@/lib/board";
import { formatMonth, formatMonthLong, parseDate, relativeDeadline, toISODate } from "@/lib/format";
import { STATUS_LABELS, TYPE_LABELS, type Application } from "@/lib/types";

interface CalEvent {
  iso: string;
  kind: "deadline" | "follow";
  app: Application;
}

function eventKey(event: CalEvent): string {
  return `${event.app.id}-${event.kind}`;
}

function groupByDay(events: CalEvent[]): [string, CalEvent[]][] {
  const groups: [string, CalEvent[]][] = [];
  for (const event of events) {
    const last = groups[groups.length - 1];
    if (last && last[0] === event.iso) {
      last[1].push(event);
    } else {
      groups.push([event.iso, [event]]);
    }
  }
  return groups;
}

export default function CalendrierPage() {
  const { visibleApplications, hydrated } = useAppState();
  const query = useShellSearch()?.query ?? "";
  const today = useMemo(() => new Date(), []);
  const todayIso = toISODate(today);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(todayIso);
  const [view, setView] = useState<"mois" | "agenda">("mois");

  const apps = useMemo(() => {
    const text = query.trim().toLowerCase();
    return visibleApplications.filter((app) => {
      if (isClosed(app)) return false;
      if (!text) return true;
      return [app.organisation, app.role, app.location, app.notes]
        .join(" ")
        .toLowerCase()
        .includes(text);
    });
  }, [visibleApplications, query]);

  const events = useMemo<CalEvent[]>(() => {
    const list: CalEvent[] = [];
    for (const app of apps) {
      if (app.deadline) list.push({ iso: app.deadline, kind: "deadline", app });
      if (app.nextFollowUp) list.push({ iso: app.nextFollowUp, kind: "follow", app });
    }
    return list.sort(
      (a, b) =>
        a.iso.localeCompare(b.iso) ||
        (a.kind === b.kind ? 0 : a.kind === "deadline" ? -1 : 1),
    );
  }, [apps]);

  const byDay = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    for (const event of events) {
      const current = map.get(event.iso) ?? [];
      current.push(event);
      map.set(event.iso, current);
    }
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = addDays(first, -offset);
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
  }, [cursor]);

  const monthEvents = useMemo(
    () =>
      events.filter((event) => {
        const date = parseDate(event.iso);
        return date.getFullYear() === cursor.getFullYear() && date.getMonth() === cursor.getMonth();
      }),
    [events, cursor],
  );

  const kpis = useMemo(() => {
    const weekStart = startOfWeek(today);
    const weekEnd = addDays(weekStart, 7);
    const week = events.filter((event) => {
      const date = parseDate(event.iso);
      return date >= weekStart && date < weekEnd;
    }).length;
    const month = events.filter((event) => {
      const date = parseDate(event.iso);
      return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
    }).length;
    const overdue = apps.filter(isOverdueFollow).length;
    const upcoming = events.filter((event) => event.iso >= todayIso).length;
    return { week, month, overdue, upcoming };
  }, [events, apps, today, todayIso]);

  const selectedEvents = byDay.get(selected) ?? [];
  const upcoming = useMemo(
    () => events.filter((event) => event.iso >= todayIso).slice(0, 4),
    [events, todayIso],
  );
  const monthLabel = `${capitalize(formatMonthLong(cursor.getMonth()))} ${cursor.getFullYear()}`;

  const moveMonth = (delta: number) => {
    setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const goToday = () => {
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(todayIso);
  };

  const selectEventDay = (iso: string) => {
    const date = parseDate(iso);
    setSelected(iso);
    setCursor(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  if (!hydrated) {
    return (
      <div className="kb-board">
        <div className="kb-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <p className="kb-empty-line">Chargement de votre calendrier…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-board kb-page">
      <div className="kb-page-head">
        <div className="kb-page-title">
          <span className="kb-kicker lime">Agenda</span>
          <h1>Calendrier</h1>
          <p>Échéances et relances de vos dossiers, mois par mois.</p>
        </div>
        <div className="kb-page-actions">
          <div className="kb-month-nav">
            <button
              type="button"
              className="kb-round dark"
              onClick={() => moveMonth(-1)}
              aria-label="Mois précédent"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <strong className="kb-month-label" aria-live="polite">
              {monthLabel}
            </strong>
            <button
              type="button"
              className="kb-round dark"
              onClick={() => moveMonth(1)}
              aria-label="Mois suivant"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="kb-pill-btn" onClick={goToday}>
            Aujourd&apos;hui
          </button>
          <div className="kb-subtabs" role="group" aria-label="Mode d'affichage">
            <button
              type="button"
              className={view === "mois" ? "active" : ""}
              aria-pressed={view === "mois"}
              onClick={() => setView("mois")}
            >
              <LayoutGrid size={14} aria-hidden="true" />
              Mois
            </button>
            <button
              type="button"
              className={view === "agenda" ? "active" : ""}
              aria-pressed={view === "agenda"}
              onClick={() => setView("agenda")}
            >
              <List size={14} aria-hidden="true" />
              Agenda
            </button>
          </div>
        </div>
      </div>

      <section className="kb-kpis" aria-label="Repères du calendrier">
        <article className="kb-kpi">
          <span className="kb-kpi-ico royal">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.week}</strong>
            <span>Cette semaine</span>
            <small>échéances et relances</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico navy">
            <Clock size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.month}</strong>
            <span>Ce mois-ci</span>
            <small>{capitalize(formatMonthLong(today.getMonth()))} {today.getFullYear()}</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico danger">
            <BellRing size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.overdue}</strong>
            <span>En retard</span>
            <small>relances à faire</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico lime">
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.upcoming}</strong>
            <span>À venir</span>
            <small>dates à ne pas manquer</small>
          </div>
        </article>
      </section>

      <div className="kb-cal-layout">
        <section className="kb-card kb-month-card" aria-label={`Calendrier de ${monthLabel}`}>
          <header className="kb-card-head kb-month-head">
            <h2>{monthLabel}</h2>
            <div className="kb-legend-pills" aria-hidden="true">
              <span className="kb-legend-pill deadline">
                <i /> Échéance
              </span>
              <span className="kb-legend-pill follow">
                <i /> Relance
              </span>
            </div>
          </header>

          {view === "mois" ? (
            <div className="kb-month" role="group" aria-label={`Calendrier de ${monthLabel}`}>
              <div className="kb-month-days" aria-hidden="true">
                {DAY_SHORT.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="kb-month-grid">
                {cells.map((day) => {
                  const iso = toISODate(day);
                  const list = byDay.get(iso) ?? [];
                  const inMonth = day.getMonth() === cursor.getMonth();
                  const isToday = sameDay(day, today);
                  const isSelected = iso === selected;
                  return (
                    <button
                      type="button"
                      key={iso}
                      className={`kb-mcell${inMonth ? "" : " out"}${isToday ? " today" : ""}${
                        isSelected ? " sel" : ""
                      }`}
                      onClick={() => setSelected(iso)}
                      aria-label={`${longDate(iso)}${
                        list.length > 0
                          ? `, ${list.length} échéance${list.length > 1 ? "s" : ""}`
                          : ", aucune échéance"
                      }`}
                      aria-pressed={isSelected}
                    >
                      <span className="kb-mday">{day.getDate()}</span>
                      <span className="kb-mchips" aria-hidden="true">
                        {list.slice(0, 2).map((event) => (
                          <span key={eventKey(event)} className={`kb-mchip ${event.kind}`}>
                            <i />
                            {event.app.organisation}
                          </span>
                        ))}
                        {list.length > 2 ? <span className="kb-mmore">+{list.length - 2}</span> : null}
                      </span>
                      {list.length > 0 ? (
                        <span className="kb-mdots" aria-hidden="true">
                          {list.slice(0, 3).map((event, index) => (
                            <i key={index} className={event.kind} />
                          ))}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : monthEvents.length === 0 ? (
            <p className="kb-empty-line">Aucune échéance sur ce mois.</p>
          ) : (
            <div className="kb-agenda-list">
              {groupByDay(monthEvents).map(([iso, list]) => (
                <div className="kb-agenda-group" key={iso}>
                  <div className="kb-agenda-date">
                    <strong>{capitalize(longDate(iso))}</strong>
                    <span>{relativeDeadline(iso)}</span>
                  </div>
                  {list.map((event) => (
                    <Link
                      href="/dashboard/candidatures"
                      className="kb-ev-row"
                      key={eventKey(event)}
                    >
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
                      <ArrowUpRight size={15} className="kb-ev-more" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="kb-cal-side">
          <section className="kb-card kb-day-card" aria-label="Échéances du jour sélectionné">
            <header className="kb-card-head">
              <div>
                <span className="kb-kicker royal">Jour sélectionné</span>
                <h2>{capitalize(longDate(selected))}</h2>
              </div>
              <span className="kb-count-pill">{selectedEvents.length}</span>
            </header>

            {selectedEvents.length === 0 ? (
              <p className="kb-empty-line">
                Aucune échéance ce jour. Choisissez un autre jour dans le calendrier.
              </p>
            ) : (
              <div className="kb-day-list">
                {selectedEvents.map((event) => (
                  <article className="kb-day-ev" key={eventKey(event)}>
                    <span className={`kb-ev-ico ${event.kind}`} aria-hidden="true">
                      {event.kind === "deadline" ? (
                        <CalendarDays size={15} />
                      ) : (
                        <BellRing size={15} />
                      )}
                    </span>
                    <div className="kb-ev-info">
                      <strong>{event.app.organisation}</strong>
                      <small>
                        {event.kind === "deadline" ? "Échéance" : "Relance"} · {event.app.role}
                      </small>
                      <span className="kb-ev-tags">
                        <span className={`kb-chip-pill ${event.app.type}`}>
                          {TYPE_LABELS[event.app.type]}
                        </span>
                        <span className={`kb-status-tag ${event.app.status}`}>
                          {STATUS_LABELS[event.app.status]}
                        </span>
                      </span>
                    </div>
                    <Link
                      href="/dashboard/candidatures"
                      className="kb-mini-btn"
                      aria-label={`Ouvrir le dossier ${event.app.organisation}`}
                      title="Ouvrir le dossier"
                    >
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            )}

            <Link href="/dashboard/relances" className="kb-btn-royal kb-btn-block">
              Préparer mes relances
            </Link>
          </section>

          <section className="kb-card kb-upnext" aria-label="Prochaines dates">
            <header className="kb-card-head">
              <h2>À venir</h2>
              <Link href="/dashboard/relances" className="kb-head-link">
                Relances
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </header>

            {upcoming.length === 0 ? (
              <p className="kb-empty-line">Rien de prévu pour le moment.</p>
            ) : (
              <div className="kb-up-list">
                {upcoming.map((event) => {
                  const date = parseDate(event.iso);
                  return (
                    <button
                      type="button"
                      key={eventKey(event)}
                      className="kb-up-row"
                      onClick={() => selectEventDay(event.iso)}
                      aria-label={`Voir le ${longDate(event.iso)} dans le calendrier`}
                    >
                      <span className={`kb-up-date ${event.kind}`} aria-hidden="true">
                        <strong>{date.getDate()}</strong>
                        <small>{formatMonth(date.getMonth()).replace(".", "")}</small>
                      </span>
                      <span className="kb-up-body">
                        <strong>{event.app.organisation}</strong>
                        <small>
                          {event.kind === "deadline" ? "Échéance" : "Relance"} ·{" "}
                          {relativeDeadline(event.iso)}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
