"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BellRing,
  Briefcase,
  CalendarClock,
  MessageSquare,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { ActivityChart } from "@/components/ActivityChart";
import { Reveal } from "@/components/Reveal";
import { StatCard } from "@/components/StatCard";
import { StatusBadge, TypeBadge } from "@/components/StatusBadge";
import { useAppState } from "@/components/AppStateProvider";
import {
  computeStats,
  daysUntil,
  formatMonth,
  monthlyActivity,
  parseDate,
  relativeDeadline,
  sortByFollowUp,
} from "@/lib/format";

export default function DashboardPage() {
  const { visibleApplications, profile, applications } = useAppState();
  const stats = computeStats(visibleApplications);
  const points = monthlyActivity(visibleApplications);

  const followUps = sortByFollowUp(visibleApplications).slice(0, 4);
  const deadlines = [...visibleApplications]
    .filter((application) => {
      if (application.deadline === null) return false;
      const days = daysUntil(application.deadline);
      return days !== null && days >= 0;
    })
    .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""))
    .slice(0, 4);

  const recent = [...visibleApplications]
    .filter((application) => application.sentDate !== null)
    .sort((a, b) => (b.sentDate ?? "").localeCompare(a.sentDate ?? ""))
    .slice(0, 4);

  const monthNow = formatMonth(new Date().getMonth());
  const thisMonthCount = points[points.length - 1]?.total ?? 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Bonjour {profile.name.split(" ")[0]}</h2>
          <p>
            {stats.total} dossiers suivis · {stats.followUpsSoon} relances prévues cette semaine ·{" "}
            {applications.length} candidatures enregistrées
          </p>
        </div>
        <div className="actions">
          <Link href="/dashboard/assistant" className="btn btn-ghost btn-sm">
            <Sparkles size={15} />
            Assistant IA
          </Link>
          <Link href="/dashboard/candidatures" className="btn btn-primary btn-sm">
            <Plus size={15} />
            Nouvelle candidature
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Total des candidatures"
          value={stats.total}
          icon={Briefcase}
          trend="up"
          trendLabel={`+${thisMonthCount} en ${monthNow}`}
          delay={0}
        />
        <StatCard
          label="En attente de réponse"
          value={stats.pending}
          icon={CalendarClock}
          trend="flat"
          trendLabel={`${stats.followUpsSoon} relances`}
          delay={60}
        />
        <StatCard
          label="Entretiens"
          value={stats.interviews}
          icon={MessageSquare}
          trend="up"
          trendLabel="2 cette semaine"
          delay={120}
        />
        <StatCard
          label="Offres ou refus"
          value={stats.closed}
          icon={Target}
          trend="flat"
          trendLabel={`${stats.offers} offre${stats.offers > 1 ? "s" : ""} · ${stats.refused} refus`}
          delay={180}
        />
        <StatCard
          label="Taux de réponse"
          value={stats.responseRate}
          suffix="%"
          icon={TrendingUp}
          trend={stats.responseRate >= 30 ? "up" : "down"}
          trendLabel={stats.responseRate >= 30 ? "au-dessus de 30 %" : "à améliorer"}
          delay={240}
        />
      </div>

      <div className="dash-grid">
        <div className="panel-stack">
          <Reveal>
            <ActivityChart points={points} />
          </Reveal>

          <Reveal delay={0.05}>
            <div className="glass card-block">
              <div className="card-head">
                <div>
                  <h3>Dernières candidatures</h3>
                  <p>Vos envois les plus récents</p>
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

              <div className="mini-list" style={{ marginTop: 10 }}>
                {recent.length === 0 ? (
                  <div className="empty">Aucune candidature envoyée pour ce profil.</div>
                ) : (
                  recent.map((application) => {
                    const parts = application.sentDate
                      ? parseDate(application.sentDate)
                      : new Date();
                    return (
                      <div className="mini-item" key={application.id}>
                        <div className="when">
                          <b>{parts.getDate()}</b>
                          <small>{formatMonth(parts.getMonth()).replace(".", "")}</small>
                        </div>
                        <div className="body">
                          <strong>{application.organisation}</strong>
                          <small>{application.role}</small>
                        </div>
                        <TypeBadge type={application.type} />
                        <StatusBadge status={application.status} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </Reveal>
        </div>

        <div className="side-lists">
          <Reveal delay={0.08}>
            <div className="glass card-block">
              <div className="card-head">
                <div>
                  <h3>Prochaines relances</h3>
                  <p>À ne pas laisser filer</p>
                </div>
                <BellRing size={17} color="var(--muted)" />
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

          <Reveal delay={0.12}>
            <div className="glass card-block">
              <div className="card-head">
                <div>
                  <h3>Prochaines échéances</h3>
                  <p>Dates limites de dépôt</p>
                </div>
                <CalendarClock size={17} color="var(--muted)" />
              </div>

              <div className="mini-list">
                {deadlines.length === 0 ? (
                  <div className="empty">Aucune échéance enregistrée.</div>
                ) : (
                  deadlines.map((application) => {
                    const date = application.deadline
                      ? parseDate(application.deadline)
                      : new Date();
                    const days = daysUntil(application.deadline);
                    const urgent = days !== null && days <= 7;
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
                          {relativeDeadline(application.deadline)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
