"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, X } from "lucide-react";
import type { Application, ApplicationStatus, ApplicationType } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER, TYPE_LABELS } from "@/lib/types";

export type ApplicationDraft = Omit<Application, "id">;

interface ApplicationFormProps {
  initial?: Application | null;
  onClose: () => void;
  onSubmit: (draft: ApplicationDraft) => void;
}

const EMPTY: ApplicationDraft = {
  organisation: "",
  role: "",
  type: "emploi",
  status: "brouillon",
  location: "",
  sentDate: null,
  deadline: null,
  nextFollowUp: null,
  notes: "",
};

export function ApplicationForm({ initial, onClose, onSubmit }: ApplicationFormProps) {
  const [draft, setDraft] = useState<ApplicationDraft>(() =>
    initial
      ? {
          organisation: initial.organisation,
          role: initial.role,
          type: initial.type,
          status: initial.status,
          location: initial.location,
          sentDate: initial.sentDate,
          deadline: initial.deadline,
          nextFollowUp: initial.nextFollowUp,
          notes: initial.notes,
        }
      : EMPTY,
  );
  const [errors, setErrors] = useState<{ organisation?: string; role?: string }>({});

  const update = <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { organisation?: string; role?: string } = {};
    if (draft.organisation.trim().length < 2) {
      nextErrors.organisation = "Indiquez l'entreprise ou le programme.";
    }
    if (draft.role.trim().length < 2) {
      nextErrors.role = "Indiquez l'intitulé du poste ou de la bourse.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      ...draft,
      organisation: draft.organisation.trim(),
      role: draft.role.trim(),
      location: draft.location.trim(),
    });
  };

  return (
    <div className="overlay" onMouseDown={onClose} role="presentation">
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? "Modifier la candidature" : "Nouvelle candidature"}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form onSubmit={submit} style={{ display: "contents" }}>
          <div className="drawer-head">
            <div>
              <h3>{initial ? "Modifier la candidature" : "Nouvelle candidature"}</h3>
              <p>Emploi, bourse ou programme : tout se suit de la même façon.</p>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer">
              <X size={17} />
            </button>
          </div>

          <div className="drawer-body">
            <div className="field">
              <label htmlFor="organisation">Entreprise ou programme</label>
              <input
                id="organisation"
                className={`input${errors.organisation ? " invalid" : ""}`}
                placeholder="EPFL Excellence Fellowship"
                value={draft.organisation}
                onChange={(event) => update("organisation", event.target.value)}
              />
              {errors.organisation ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {errors.organisation}
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="role">Poste ou intitulé</label>
              <input
                id="role"
                className={`input${errors.role ? " invalid" : ""}`}
                placeholder="Master en informatique"
                value={draft.role}
                onChange={(event) => update("role", event.target.value)}
              />
              {errors.role ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {errors.role}
                </span>
              ) : null}
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="type">Type</label>
                <select
                  id="type"
                  className="select"
                  value={draft.type}
                  onChange={(event) => update("type", event.target.value as ApplicationType)}
                >
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="status">Statut</label>
                <select
                  id="status"
                  className="select"
                  value={draft.status}
                  onChange={(event) => update("status", event.target.value as ApplicationStatus)}
                >
                  {STATUS_ORDER.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="location">Lieu</label>
              <input
                id="location"
                className="input"
                placeholder="Lausanne, Suisse · À distance"
                value={draft.location}
                onChange={(event) => update("location", event.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="sentDate">Date d&apos;envoi</label>
                <input
                  id="sentDate"
                  type="date"
                  className="input"
                  value={draft.sentDate ?? ""}
                  onChange={(event) => update("sentDate", event.target.value || null)}
                />
              </div>
              <div className="field">
                <label htmlFor="deadline">Date limite</label>
                <input
                  id="deadline"
                  type="date"
                  className="input"
                  value={draft.deadline ?? ""}
                  onChange={(event) => update("deadline", event.target.value || null)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="nextFollowUp">
                Prochaine relance
                <span className="hint">facultatif</span>
              </label>
              <input
                id="nextFollowUp"
                type="date"
                className="input"
                value={draft.nextFollowUp ?? ""}
                onChange={(event) => update("nextFollowUp", event.target.value || null)}
              />
            </div>

            <div className="field">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                className="textarea"
                rows={4}
                placeholder="Pièces envoyées, contact, points à préparer pour l'entretien…"
                value={draft.notes}
                onChange={(event) => update("notes", event.target.value)}
              />
            </div>
          </div>

          <div className="drawer-foot">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              {initial ? "Enregistrer" : "Ajouter la candidature"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
