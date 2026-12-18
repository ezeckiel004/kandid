"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAppState } from "@/components/AppStateProvider";
import { useShellSearch } from "@/components/shell-search";
import { capitalize, isClosed } from "@/lib/board";
import { computeStats, daysUntil, formatMonth } from "@/lib/format";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  TYPE_LABELS,
  type ApplicationStatus,
  type ApplicationType,
} from "@/lib/types";

const TYPES: ApplicationType[] = ["emploi", "bourse", "programme"];
const TYPE_COLORS: Record<ApplicationType, string> = {
  emploi: "#2F5BFF",
  bourse: "#D4F53C",
  programme: "#0B1A5C",
};

interface MonthBucket {
  key: string;
  label: string;
  total: number;
  emploi: number;
  bourse: number;
  programme: number;
}

function Donut({
  parts,
  total,
}: {
  parts: { label: string; value: number; color: string }[];
  total: number;
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const visible = parts.filter((part) => part.value > 0);
  return (
    <div className="kb-donut-wrap">
      <svg
        className="kb-donut"
        viewBox="0 0 140 140"
        role="img"
        aria-label={`Répartition par type : ${parts
          .map((part) => `${part.label} ${part.value}`)
          .join(", ")}`}
      >
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#E8ECF3" strokeWidth="18" />
        {total > 0
          ? visible.map((part) => {
              const length = (part.value / total) * circumference;
              const node = (
                <circle
                  key={part.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={part.color}
                  strokeWidth="18"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                />
              );
              offset += length;
              return node;
            })
          : null}
        <text x="70" y="68" textAnchor="middle" className="kb-donut-num">
          {total}
        </text>
        <text x="70" y="86" textAnchor="middle" className="kb-donut-lbl">
          dossier{total > 1 ? "s" : ""}
        </text>
      </svg>
      <ul className="kb-legend">
        {parts.map((part) => (
          <li key={part.label}>
            <i style={{ background: part.color }} aria-hidden="true" />
            <span>{part.label}</span>
            <strong>
              {part.value} · {total === 0 ? 0 : Math.round((part.value / total) * 100)} %
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StatistiquesPage() {
  const { visibleApplications, hydrated } = useAppState();
  const query = useShellSearch()?.query ?? "";
  const [months, setMonths] = useState<6 | 12>(6);
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => {
    const month = `${today.getMonth() + 1}`.padStart(2, "0");
    const day = `${today.getDate()}`.padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
  }, [today]);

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

  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const sentCount = filtered.filter((application) => application.sentDate !== null).length;
  const answered = stats.interviews + stats.offers + stats.refused;
  const emploiCount = filtered.filter((application) => application.type === "emploi").length;
  const otherCount = filtered.length - emploiCount;

  const byStatus = useMemo(
    () =>
      STATUS_ORDER.map((status) => ({
        status,
        count: filtered.filter((application) => application.status === status).length,
      })),
    [filtered],
  );
  const maxStatus = Math.max(1, ...byStatus.map((item) => item.count));

  const byType = useMemo(
    () =>
      TYPES.map((type) => ({
        type,
        count: filtered.filter((application) => application.type === type).length,
      })),
    [filtered],
  );

  const donutParts = byType.map((item) => ({
    label: TYPE_LABELS[item.type],
    value: item.count,
    color: TYPE_COLORS[item.type],
  }));

  const points = useMemo<MonthBucket[]>(() => {
    const list: MonthBucket[] = [];
    for (let offset = months - 1; offset >= 0; offset -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
      const key = `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
      const inMonth = filtered.filter((application) => application.sentDate?.startsWith(key));
      list.push({
        key,
        label: capitalize(formatMonth(date.getMonth()).replace(".", "")),
        total: inMonth.length,
        emploi: inMonth.filter((application) => application.type === "emploi").length,
        bourse: inMonth.filter((application) => application.type === "bourse").length,
        programme: inMonth.filter((application) => application.type === "programme").length,
      });
    }
    return list;
  }, [filtered, months, today]);

  const maxTotal = Math.max(1, ...points.map((point) => point.total));
  const totalSentPeriod = points.reduce((sum, point) => sum + point.total, 0);

  const typeRates = useMemo(
    () =>
      TYPES.map((type) => {
        const list = filtered.filter((application) => application.type === type);
        const sent = list.filter((application) => application.sentDate !== null).length;
        const replies = list.filter((application) => {
          const status: ApplicationStatus = application.status;
          return status === "entretien" || status === "offre" || status === "refus";
        }).length;
        return {
          type,
          total: list.length,
          sent,
          replies,
          rate: sent === 0 ? 0 : Math.round((replies / sent) * 100),
        };
      }),
    [filtered],
  );

  const bestType = useMemo(() => {
    const scored = typeRates.filter((item) => item.sent > 0).sort((a, b) => b.rate - a.rate);
    return scored[0] ?? null;
  }, [typeRates]);

  const mainType = useMemo(() => {
    const sorted = [...byType].sort((a, b) => b.count - a.count);
    return sorted[0]?.count ? sorted[0] : null;
  }, [byType]);

  const overdueFollows = filtered.filter((application) => {
    if (isClosed(application) || application.status === "relancee") return false;
    const days = daysUntil(application.nextFollowUp);
    return days !== null && days < 0;
  }).length;

  const pipelineSummary = points
    .map((point) => `${point.label} ${point.total}`)
    .join(", ");

  if (!hydrated) {
    return (
      <div className="kb-board">
        <div className="kb-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <p className="kb-empty-line">Chargement de vos statistiques…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-board kb-page">
      <div className="kb-page-head">
        <div className="kb-page-title">
          <span className="kb-kicker lime">Analyse</span>
          <h1>Statistiques</h1>
          <p>Le pouls de votre recherche : réponses, entretiens et rythme d&apos;envoi.</p>
        </div>
        <div className="kb-page-actions">
          <div className="kb-subtabs" role="group" aria-label="Période du graphique d'activité">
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
          <Link href="/dashboard/candidatures" className="kb-pill-btn">
            <ArrowUpRight size={14} aria-hidden="true" />
            Voir les dossiers
          </Link>
        </div>
      </div>

      <section className="kb-kpis" aria-label="Indicateurs clés">
        <article className="kb-kpi">
          <span className="kb-kpi-ico royal">
            <Briefcase size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{stats.total}</strong>
            <span>Dossiers suivis</span>
            <small>
              {emploiCount} emploi{emploiCount > 1 ? "s" : ""} · {otherCount} bourse
              {otherCount > 1 ? "s" : ""} &amp; programme{otherCount > 1 ? "s" : ""}
            </small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico navy">
            <Send size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{sentCount}</strong>
            <span>Candidatures envoyées</span>
            <small>
              {stats.total === 0 ? 0 : Math.round((sentCount / stats.total) * 100)} % des dossiers
            </small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico lime">
            <TrendingUp size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{stats.responseRate} %</strong>
            <span>Taux de réponse</span>
            <small>
              {answered} réponse{answered > 1 ? "s" : ""} sur {sentCount} envoi
              {sentCount > 1 ? "s" : ""}
            </small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico ink">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{stats.interviews}</strong>
            <span>Entretiens</span>
            <small>
              {stats.offers} offre{stats.offers > 1 ? "s" : ""} · {stats.refused} refus
            </small>
          </div>
        </article>
      </section>

      <div className="kb-stat-layout">
        <section className="kb-card kb-pipeline" aria-label="Pipeline des candidatures">
          <header className="kb-card-head">
            <div>
              <span className="kb-kicker royal">Pipeline</span>
              <h2>Où en sont vos dossiers ?</h2>
            </div>
            <span className="kb-count-pill">{stats.total}</span>
          </header>

          {stats.total === 0 ? (
            <p className="kb-empty-line">Aucun dossier à analyser pour le moment.</p>
          ) : (
            <div className="kb-hbars">
              {byStatus.map((item) => (
                <div className="kb-hbar-row" key={item.status}>
                  <span className="kb-hbar-label">{STATUS_LABELS[item.status]}</span>
                  <span className="kb-hbar-track" aria-hidden="true">
                    <i
                      className={`kb-hbar-fill ${item.status}`}
                      style={{ width: `${(item.count / maxStatus) * 100}%` }}
                    />
                  </span>
                  <strong className="kb-hbar-val">
                    {item.count}
                    <small>{Math.round((item.count / stats.total) * 100)} %</small>
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="kb-card kb-types" aria-label="Répartition par type">
          <header className="kb-card-head">
            <div>
              <span className="kb-kicker royal">Répartition</span>
              <h2>Par type de dossier</h2>
            </div>
          </header>
          <Donut parts={donutParts} total={stats.total} />
        </section>

        <section className="kb-card kb-activity" aria-label="Activité mensuelle">
          <header className="kb-card-head">
            <div>
              <span className="kb-kicker royal">Rythme</span>
              <h2>Candidatures envoyées</h2>
            </div>
            <span className="kb-period-note">
              {totalSentPeriod} envoi{totalSentPeriod > 1 ? "s" : ""} sur {months} mois
            </span>
          </header>

          <div className="kb-bars-scroll">
            <div
              className="kb-bars"
              role="img"
              aria-label={`Candidatures envoyées par mois : ${pipelineSummary}`}
            >
              {points.map((point) => (
                <div className="kb-bar-col" key={point.key}>
                  <span className="kb-bar-val">{point.total > 0 ? point.total : ""}</span>
                  <div className="kb-bar-track" aria-hidden="true">
                    <div
                      className="kb-bar-stack"
                      style={{
                        height: `${
                          point.total > 0 ? Math.max(8, (point.total / maxTotal) * 100) : 0
                        }%`,
                      }}
                    >
                      {point.programme > 0 ? (
                        <i className="programme" style={{ flexGrow: point.programme }} />
                      ) : null}
                      {point.bourse > 0 ? (
                        <i className="bourse" style={{ flexGrow: point.bourse }} />
                      ) : null}
                      {point.emploi > 0 ? (
                        <i className="emploi" style={{ flexGrow: point.emploi }} />
                      ) : null}
                    </div>
                  </div>
                  <span className="kb-bar-lbl">{point.label}</span>
                </div>
              ))}
            </div>
          </div>

          <ul className="kb-legend-inline">
            {TYPES.map((type) => (
              <li key={type}>
                <i style={{ background: TYPE_COLORS[type] }} aria-hidden="true" />
                {TYPE_LABELS[type]}
              </li>
            ))}
          </ul>
        </section>

        <div className="kb-stat-side">
          <section className="kb-card kb-rates" aria-label="Taux de réponse par type">
            <header className="kb-card-head">
              <div>
                <span className="kb-kicker royal">Efficacité</span>
                <h2>Taux de réponse par type</h2>
              </div>
            </header>
            <div className="kb-rates-list">
              {typeRates.map((item) => (
                <div className="kb-rate-row" key={item.type}>
                  <div className="kb-rate-top">
                    <span className={`kb-chip-pill ${item.type}`}>{TYPE_LABELS[item.type]}</span>
                    <strong>{item.rate} %</strong>
                  </div>
                  <span className="kb-rate-track" aria-hidden="true">
                    <i style={{ width: `${Math.max(item.rate, 3)}%` }} />
                  </span>
                  <small>
                    {item.replies} réponse{item.replies > 1 ? "s" : ""} · {item.sent} envoi
                    {item.sent > 1 ? "s" : ""} · {item.total} dossier{item.total > 1 ? "s" : ""}
                  </small>
                </div>
              ))}
            </div>
          </section>

          <section className="kb-card kb-insights" aria-label="Lecture express">
            <header className="kb-card-head">
              <div>
                <span className="kb-kicker royal">Lecture express</span>
                <h2>À retenir</h2>
              </div>
              <Sparkles size={17} className="kb-insights-ico" aria-hidden="true" />
            </header>
            <ul className="kb-insights-list">
              <li>
                <BarChart3 size={15} aria-hidden="true" />
                <span>
                  {bestType
                    ? `Meilleur taux de réponse : ${TYPE_LABELS[bestType.type]} avec ${bestType.rate} %.`
                    : "Envoyez un premier dossier pour comparer les taux de réponse."}
                </span>
              </li>
              <li>
                <Briefcase size={15} aria-hidden="true" />
                <span>
                  {mainType
                    ? `Type le plus présent : ${TYPE_LABELS[mainType.type]} (${mainType.count} dossier${mainType.count > 1 ? "s" : ""}).`
                    : "Aucun dossier enregistré pour l'instant."}
                </span>
              </li>
              <li>
                <Clock size={15} aria-hidden="true" />
                <span>
                  {overdueFollows > 0
                    ? `${overdueFollows} relance${overdueFollows > 1 ? "s" : ""} en retard à traiter.`
                    : "Aucune relance en retard : votre suivi est à jour."}
                </span>
              </li>
            </ul>
            <Link href="/dashboard/relances" className="kb-btn-royal kb-btn-block">
              Voir mes relances
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
