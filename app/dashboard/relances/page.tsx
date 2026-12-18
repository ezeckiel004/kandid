"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Send,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/components/AppStateProvider";
import { useShellSearch } from "@/components/shell-search";
import { addDays, followUpMessage, isClosed, orgInitials } from "@/lib/board";
import { daysUntil, formatDate, relativeDeadline, toISODate } from "@/lib/format";
import { STATUS_LABELS, TYPE_LABELS, type Application } from "@/lib/types";

type RelanceTab = "afaire" | "relancees";

export default function RelancesPage() {
  const { visibleApplications, profile, hydrated, updateApplication } = useAppState();
  const query = useShellSearch()?.query ?? "";
  const [tab, setTab] = useState<RelanceTab>("afaire");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const todayIso = toISODate(new Date());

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

  const toDo = useMemo(
    () =>
      apps
        .filter((app) => app.nextFollowUp !== null && app.status !== "relancee")
        .sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? "")),
    [apps],
  );

  const done = useMemo(
    () =>
      apps
        .filter((app) => app.status === "relancee")
        .sort((a, b) => (b.nextFollowUp ?? "").localeCompare(a.nextFollowUp ?? "")),
    [apps],
  );

  const kpis = useMemo(() => {
    const overdue = toDo.filter((app) => (app.nextFollowUp ?? "") < todayIso).length;
    const week = toDo.filter((app) => {
      const days = daysUntil(app.nextFollowUp);
      return days !== null && days >= 0 && days <= 7;
    }).length;
    return { overdue, week, later: toDo.length - overdue - week, done: done.length };
  }, [toDo, done, todayIso]);

  const currentList = tab === "afaire" ? toDo : done;
  const selected = currentList.find((app) => app.id === selectedId) ?? currentList[0] ?? null;
  const message = selected ? followUpMessage(selected, profile.name) : "";

  const copyMessage = async () => {
    if (!selected) return;
    setNotice(null);
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(selected.id);
      window.setTimeout(
        () => setCopiedId((value) => (value === selected.id ? null : value)),
        2200,
      );
    } catch {
      setNotice({
        tone: "error",
        text: "Copie impossible dans ce navigateur. Sélectionnez le texte pour le copier.",
      });
    }
  };

  const markRelanced = async (application: Application) => {
    setBusyId(application.id);
    setNotice(null);
    try {
      await updateApplication(application.id, {
        status: "relancee",
        sentDate: application.sentDate ?? todayIso,
        nextFollowUp: toISODate(addDays(new Date(), 7)),
      });
      setNotice({
        tone: "ok",
        text: `Relance enregistrée pour ${application.organisation}. Prochain rappel dans 7 jours.`,
      });
    } catch (error) {
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Impossible d'enregistrer la relance. Réessayez.",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (!hydrated) {
    return (
      <div className="kb-board">
        <div className="kb-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <p className="kb-empty-line">Chargement de vos relances…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-board kb-page">
      <div className="kb-page-head">
        <div className="kb-page-title">
          <span className="kb-kicker lime">Suivi</span>
          <h1>Relances</h1>
          <p>Les messages à envoyer, classés par date, avec un modèle prêt à copier.</p>
        </div>
        <div className="kb-page-actions">
          <div className="kb-subtabs" role="tablist" aria-label="Listes de relances">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "afaire"}
              className={tab === "afaire" ? "active" : ""}
              onClick={() => setTab("afaire")}
            >
              À relancer
              <b>{toDo.length}</b>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "relancees"}
              className={tab === "relancees" ? "active" : ""}
              onClick={() => setTab("relancees")}
            >
              Relancées
              <b>{done.length}</b>
            </button>
          </div>
          <Link href="/dashboard/candidatures" className="kb-pill-btn">
            <ArrowUpRight size={14} aria-hidden="true" />
            Tous les dossiers
          </Link>
        </div>
      </div>

      <section className="kb-kpis" aria-label="Repères des relances">
        <article className="kb-kpi">
          <span className="kb-kpi-ico danger">
            <Clock size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.overdue}</strong>
            <span>En retard</span>
            <small>à relancer sans attendre</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico royal">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.week}</strong>
            <span>Cette semaine</span>
            <small>dans les sept prochains jours</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico navy">
            <Send size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.later}</strong>
            <span>Plus tard</span>
            <small>relances planifiées</small>
          </div>
        </article>
        <article className="kb-kpi">
          <span className="kb-kpi-ico lime">
            <Check size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>{kpis.done}</strong>
            <span>Relancées</span>
            <small>messages déjà envoyés</small>
          </div>
        </article>
      </section>

      {notice ? (
        <div
          className={`kb-notice ${notice.tone}`}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.text}
        </div>
      ) : null}

      <div className="kb-rel-layout" role="tabpanel">
        <section className="kb-rel-list" aria-label={tab === "afaire" ? "Relances à faire" : "Relances envoyées"}>
          {currentList.length === 0 ? (
            <div className="kb-card kb-rel-empty">
              <span className="kb-kpi-ico lime" aria-hidden="true">
                <Check size={18} />
              </span>
              <h2>
                {tab === "afaire" ? "Aucune relance en attente" : "Aucune relance envoyée"}
              </h2>
              <p className="kb-empty-line">
                {tab === "afaire"
                  ? "Tous vos dossiers sont à jour. Les nouvelles relances apparaîtront ici."
                  : "Quand vous marquez un dossier comme relancé, il rejoint cette liste."}
              </p>
            </div>
          ) : (
            currentList.map((app) => {
              const overdue = tab === "afaire" && (app.nextFollowUp ?? "") < todayIso;
              const isSelected = selected?.id === app.id;
              return (
                <article
                  key={app.id}
                  className={`kb-card kb-rel-card${isSelected ? " sel" : ""}${
                    overdue ? " late" : ""
                  }`}
                >
                  <div className="kb-rel-top">
                    <span className={`kb-ava lg ${app.type}`} aria-hidden="true">
                      {orgInitials(app.organisation)}
                    </span>
                    <div className="kb-rel-id">
                      <strong>{app.organisation}</strong>
                      <small>
                        {app.role}
                        {app.location ? ` · ${app.location}` : ""}
                      </small>
                    </div>
                    <span className={`kb-rel-when${overdue ? " late" : ""}`}>
                      <Clock size={13} aria-hidden="true" />
                      {app.nextFollowUp
                        ? `${formatDate(app.nextFollowUp)} · ${relativeDeadline(app.nextFollowUp)}`
                        : "Sans date"}
                    </span>
                  </div>

                  {app.notes ? <p className="kb-rel-note">{app.notes}</p> : null}

                  <div className="kb-rel-foot">
                    <span className="kb-ev-tags">
                      <span className={`kb-chip-pill ${app.type}`}>{TYPE_LABELS[app.type]}</span>
                      <span className={`kb-status-tag ${app.status}`}>
                        {STATUS_LABELS[app.status]}
                      </span>
                    </span>
                    <span className="kb-rel-actions">
                      <button
                        type="button"
                        className="kb-btn-soft sm"
                        onClick={() => setSelectedId(app.id)}
                        aria-pressed={isSelected}
                      >
                        <Sparkles size={13} aria-hidden="true" />
                        Préparer le message
                      </button>
                      {tab === "afaire" ? (
                        <button
                          type="button"
                          className="kb-btn-royal sm"
                          onClick={() => void markRelanced(app)}
                          disabled={busyId === app.id}
                        >
                          <Send size={13} aria-hidden="true" />
                          {busyId === app.id ? "Enregistrement…" : "Marquer relancée"}
                        </button>
                      ) : (
                        <Link
                          href="/dashboard/candidatures"
                          className="kb-btn-soft sm"
                          aria-label={`Voir le dossier ${app.organisation}`}
                        >
                          <ArrowUpRight size={13} aria-hidden="true" />
                          Voir le dossier
                        </Link>
                      )}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="kb-rel-side">
          <section className="kb-card kb-rel-msg" aria-label="Message de relance prêt à copier">
            <header className="kb-card-head">
              <div>
                <span className="kb-kicker royal">Message prêt</span>
                <h2>{selected ? selected.organisation : "Aucun dossier sélectionné"}</h2>
              </div>
              {selected ? (
                <span className={`kb-chip-pill ${selected.type}`}>
                  {TYPE_LABELS[selected.type]}
                </span>
              ) : null}
            </header>

            {selected ? (
              <>
                <p className="kb-rel-msg-sub">
                  {selected.role}
                  {selected.location ? ` · ${selected.location}` : ""}
                </p>
                <pre className="kb-rel-template">{message}</pre>
                <div className="kb-rel-msg-actions">
                  <button type="button" className="kb-btn-royal" onClick={() => void copyMessage()}>
                    {copiedId === selected.id ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        Copié !
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        Copier le message
                      </>
                    )}
                  </button>
                  <Link href="/dashboard/assistant" className="kb-btn-soft">
                    <Sparkles size={14} aria-hidden="true" />
                    Assistant
                  </Link>
                </div>
                <span className="kb-copy-status" role="status" aria-live="polite">
                  {copiedId === selected.id ? "Message copié dans le presse-papiers." : ""}
                </span>
              </>
            ) : (
              <p className="kb-empty-line">
                Sélectionnez un dossier pour afficher un message de relance personnalisé.
              </p>
            )}
          </section>

          <section className="kb-card kb-rel-tips" aria-label="Bonnes pratiques">
            <h2>
              <BellRing size={16} aria-hidden="true" />
              Bonnes pratiques
            </h2>
            <ul>
              <li>Rappelez le poste et la date d&apos;envoi en une phrase.</li>
              <li>Restez bref : cinq lignes suffisent.</li>
              <li>Proposez un créneau d&apos;échange pour faciliter la réponse.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
