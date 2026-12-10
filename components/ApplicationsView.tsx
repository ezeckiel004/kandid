"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useAppState } from "./AppStateProvider";
import { ApplicationForm, type ApplicationDraft } from "./ApplicationForm";
import { StatusBadge, TypeBadge } from "./StatusBadge";
import { daysUntil, formatDate, parseDate, toISODate } from "@/lib/format";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  TYPE_LABELS,
  type Application,
  type ApplicationStatus,
  type ApplicationType,
} from "@/lib/types";

type ViewMode = "liste" | "kanban";

function initials(organisation: string): string {
  return organisation
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function logoClass(type: ApplicationType): string {
  if (type === "bourse") return "org-logo violet";
  if (type === "programme") return "org-logo emerald";
  return "org-logo";
}

export function ApplicationsView() {
  const { visibleApplications, addApplication, updateApplication, updateStatus, deleteApplication } =
    useAppState();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "tous">("tous");
  const [typeFilter, setTypeFilter] = useState<ApplicationType | "tous">("tous");
  const [view, setView] = useState<ViewMode>("liste");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [deleting, setDeleting] = useState<Application | null>(null);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return visibleApplications
      .filter((application) => (statusFilter === "tous" ? true : application.status === statusFilter))
      .filter((application) => (typeFilter === "tous" ? true : application.type === typeFilter))
      .filter((application) => {
        if (!text) return true;
        return [application.organisation, application.role, application.location, application.notes]
          .join(" ")
          .toLowerCase()
          .includes(text);
      })
      .sort((a, b) => (b.sentDate ?? b.deadline ?? "").localeCompare(a.sentDate ?? a.deadline ?? ""));
  }, [visibleApplications, statusFilter, typeFilter, query]);

  const counts = useMemo(() => {
    const base: Record<ApplicationStatus, number> = {
      brouillon: 0,
      envoyee: 0,
      relancee: 0,
      entretien: 0,
      offre: 0,
      refus: 0,
    };
    visibleApplications.forEach((application) => {
      base[application.status] += 1;
    });
    return base;
  }, [visibleApplications]);

  const submitCreate = (draft: ApplicationDraft) => {
    addApplication(draft);
    setCreating(false);
  };

  const submitEdit = (draft: ApplicationDraft) => {
    if (!editing) return;
    updateApplication(editing.id, draft);
    setEditing(null);
  };

  const changeStatus = (application: Application, status: ApplicationStatus) => {
    const sentDate =
      !application.sentDate && status !== "brouillon" ? toISODate(new Date()) : application.sentDate;
    updateApplication(application.id, { status, sentDate });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Candidatures</h2>
          <p>
            {filtered.length} dossier{filtered.length > 1 ? "s" : ""} affiché
            {filtered.length > 1 ? "s" : ""} sur {visibleApplications.length}
          </p>
        </div>
        <div className="actions">
          <div className="segmented" role="group" aria-label="Mode d'affichage">
            <button
              type="button"
              className={view === "liste" ? "active" : ""}
              onClick={() => setView("liste")}
              aria-pressed={view === "liste"}
            >
              <List size={14} />
              Liste
            </button>
            <button
              type="button"
              className={view === "kanban" ? "active" : ""}
              onClick={() => setView("kanban")}
              aria-pressed={view === "kanban"}
            >
              <LayoutGrid size={14} />
              Kanban
            </button>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
            <Plus size={15} />
            Ajouter
          </button>
        </div>
      </div>

      <div className="glass" style={{ padding: 14 }}>
        <div className="toolbar">
          <div className="search">
            <Search size={15} />
            <input
              className="input"
              placeholder="Rechercher une entreprise, un poste…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Rechercher une candidature"
            />
          </div>

          <div className="chip-row" role="group" aria-label="Filtrer par type">
            <button
              type="button"
              className={`chip${typeFilter === "tous" ? " active" : ""}`}
              onClick={() => setTypeFilter("tous")}
            >
              Tous les types
            </button>
            {(Object.keys(TYPE_LABELS) as ApplicationType[]).map((type) => (
              <button
                key={type}
                type="button"
                className={`chip${typeFilter === type ? " active" : ""}`}
                onClick={() => setTypeFilter(type)}
              >
                {TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        </div>

        <div className="chip-row" style={{ marginTop: 10 }} role="group" aria-label="Filtrer par statut">
          <button
            type="button"
            className={`chip${statusFilter === "tous" ? " active" : ""}`}
            onClick={() => setStatusFilter("tous")}
          >
            Tous les statuts
            <span className="n">{visibleApplications.length}</span>
          </button>
          {STATUS_ORDER.map((status) => (
            <button
              key={status}
              type="button"
              className={`chip${statusFilter === status ? " active" : ""}`}
              onClick={() => setStatusFilter(status)}
            >
              {STATUS_LABELS[status]}
              <span className="n">{counts[status]}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass card-block" style={{ textAlign: "center", padding: "48px 20px" }}>
          <h3 style={{ fontSize: 16 }}>Aucune candidature ne correspond</h3>
          <p className="muted small" style={{ marginTop: 8 }}>
            Modifiez vos filtres ou ajoutez un nouveau dossier.
          </p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginTop: 18 }}
            onClick={() => {
              setQuery("");
              setStatusFilter("tous");
              setTypeFilter("tous");
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : view === "liste" ? (
        <div className="glass table-card">
          <div className="table-scroll">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Organisation & poste</th>
                  <th>Type</th>
                  <th>Statut</th>
                  <th>Envoi</th>
                  <th>Date limite</th>
                  <th>Relance</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((application) => {
                  const deadlineDays = daysUntil(application.deadline);
                  const urgent = deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 7;
                  return (
                    <tr key={application.id}>
                      <td>
                        <div className="org-cell">
                          <span className={logoClass(application.type)}>
                            {initials(application.organisation)}
                          </span>
                          <div>
                            <strong>{application.organisation}</strong>
                            <small>{application.role}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <TypeBadge type={application.type} />
                      </td>
                      <td>
                        <select
                          className="status-select"
                          value={application.status}
                          onChange={(event) =>
                            changeStatus(application, event.target.value as ApplicationStatus)
                          }
                          aria-label={`Statut de ${application.organisation}`}
                        >
                          {STATUS_ORDER.map((status) => (
                            <option key={status} value={status}>
                              {STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="date-cell">{formatDate(application.sentDate)}</td>
                      <td className={`date-cell${urgent ? " urgent" : ""}`}>
                        {formatDate(application.deadline)}
                        {urgent ? <small>{deadlineDays} j restants</small> : null}
                      </td>
                      <td className="date-cell">
                        {formatDate(application.nextFollowUp)}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            onClick={() => setEditing(application)}
                            aria-label={`Modifier ${application.organisation}`}
                            title="Modifier"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => setDeleting(application)}
                            aria-label={`Supprimer ${application.organisation}`}
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="table-foot">
            <span>
              {filtered.length} dossier{filtered.length > 1 ? "s" : ""} · données stockées dans ce
              navigateur
            </span>
            <span className="mono">
              {filtered.filter((application) => application.type === "emploi").length} emplois ·{" "}
              {filtered.filter((application) => application.type !== "emploi").length} bourses &
              programmes
            </span>
          </div>
        </div>
      ) : (
        <div className="glass" style={{ padding: 12 }}>
          <div className="kanban">
            {STATUS_ORDER.map((status) => {
              const column = filtered.filter((application) => application.status === status);
              return (
                <div className="kanban-col" key={status}>
                  <div className="kanban-head">
                    <StatusBadge status={status} />
                    <span className="n">{column.length}</span>
                  </div>
                  {column.length === 0 ? (
                    <div className="kanban-empty">Aucun dossier</div>
                  ) : (
                    column.map((application) => {
                      const date = parseDate(application.deadline ?? application.sentDate ?? "2026-12-01");
                      return (
                        <button
                          type="button"
                          className="kanban-card"
                          key={application.id}
                          onClick={() => setEditing(application)}
                          style={{ textAlign: "left" }}
                        >
                          <strong>{application.organisation}</strong>
                          <small>{application.role}</small>
                          <div className="kfoot">
                            <TypeBadge type={application.type} />
                            <span className="kdate">
                              {application.deadline
                                ? `${date.getDate()}/${date.getMonth() + 1}`
                                : "sans date"}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {creating ? (
        <ApplicationForm onClose={() => setCreating(false)} onSubmit={submitCreate} />
      ) : null}

      {editing ? (
        <ApplicationForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={submitEdit}
        />
      ) : null}

      {deleting ? (
        <div className="modal-wrap" onClick={() => setDeleting(null)} role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmer la suppression"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="stat-ico" style={{ color: "var(--rose)", width: 34, height: 34 }}>
              <AlertTriangle size={17} />
            </span>
            <h3>Supprimer cette candidature ?</h3>
            <p>
              <strong>{deleting.organisation}</strong> — {deleting.role}. Cette action retire le
              dossier de votre suivi local.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleting(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  deleteApplication(deleting.id);
                  setDeleting(null);
                }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
