"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Sparkles, X } from "lucide-react";
import { ApiError, api, apiEnabled } from "@/lib/api";
import type { Application, ApplicationStatus, ApplicationType } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER, TYPE_LABELS } from "@/lib/types";

export type ApplicationDraft = Omit<Application, "id">;

interface ApplicationFormProps {
  initial?: Application | null;
  onClose: () => void;
  onSubmit: (draft: ApplicationDraft) => void | Promise<void>;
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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [offerText, setOfferText] = useState("");
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importInfo, setImportInfo] = useState<string | null>(null);

  const importOffer = async () => {
    setImportError(null);
    setImportInfo(null);
    if (offerText.trim().length < 20) {
      setImportError("Collez le texte complet de l'offre (20 caractères minimum).");
      return;
    }
    setImporting(true);
    try {
      const offer = await api.extractOffer({ text: offerText.trim() });
      setDraft((current) => ({
        ...current,
        organisation: offer.organisation || current.organisation,
        role: offer.role || current.role,
        type: offer.type,
        location: offer.location || current.location,
        deadline: offer.deadline ?? current.deadline,
      }));
      setErrors({});
      setImportOpen(false);
      setImportInfo("Champs préremplis par l'IA. Vérifiez et corrigez avant d'enregistrer.");
    } catch (error) {
      setImportError(
        error instanceof ApiError ? error.message : "Lecture de l'offre impossible. Réessayez.",
      );
    } finally {
      setImporting(false);
    }
  };

  const update = <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    const nextErrors: { organisation?: string; role?: string } = {};
    if (draft.organisation.trim().length < 2) {
      nextErrors.organisation = "Indiquez l'entreprise ou le programme.";
    }
    if (draft.role.trim().length < 2) {
      nextErrors.role = "Indiquez l'intitulé du poste ou de la bourse.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    try {
      await onSubmit({
        ...draft,
        organisation: draft.organisation.trim(),
        role: draft.role.trim(),
        location: draft.location.trim(),
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "L'enregistrement a échoué. Réessayez.",
      );
    } finally {
      setPending(false);
    }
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
            {apiEnabled ? (
              <div className="offer-import">
                <div className="offer-import-head">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setImportOpen((value) => !value);
                      setImportError(null);
                    }}
                    aria-expanded={importOpen}
                  >
                    <Sparkles size={14} />
                    Importer une offre
                  </button>
                  {importInfo ? <span className="offer-import-info">{importInfo}</span> : null}
                </div>

                {importOpen ? (
                  <div className="offer-import-panel">
                    <label htmlFor="offer-text">Texte de l&apos;offre</label>
                    <textarea
                      id="offer-text"
                      className="textarea"
                      rows={5}
                      placeholder="Collez ici le texte de l'offre (emploi, bourse ou programme)…"
                      value={offerText}
                      onChange={(event) => setOfferText(event.target.value)}
                    />
                    {importError ? (
                      <span className="error-text">
                        <AlertCircle size={13} />
                        {importError}
                      </span>
                    ) : null}
                    <div className="offer-import-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setImportOpen(false)}
                        disabled={importing}
                      >
                        Fermer
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={importOffer}
                        disabled={importing || offerText.trim().length < 20}
                      >
                        {importing ? "Lecture…" : "Préremplir avec l'IA"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {submitError ? (
              <div className="error-text" role="alert" style={{ marginBottom: 12 }}>
                <AlertCircle size={13} />
                {submitError}
              </div>
            ) : null}
            <div className="field">
              <label htmlFor="organisation">Entreprise ou programme</label>
              <input
                id="organisation"
                className={`input${errors.organisation ? " invalid" : ""}`}
                placeholder="Nom de l'entreprise ou du programme"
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
                placeholder="Intitulé du poste ou de la bourse"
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
                placeholder="Ville, pays · À distance"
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
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending
                ? "Enregistrement…"
                : initial
                  ? "Enregistrer"
                  : "Ajouter la candidature"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
