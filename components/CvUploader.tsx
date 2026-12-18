"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, FileText, Upload, X } from "lucide-react";
import { useAppState } from "./AppStateProvider";
import { ApiError, api, apiEnabled } from "@/lib/api";
import {
  CV_ACCEPT,
  MAX_CV_BYTES,
  cvMimeType,
  cvPreviewLines,
  fileSizeLabel,
  readFileBase64,
} from "@/lib/cv";
import type { Profile } from "@/lib/types";

export function CvSummary({ profile }: { profile: Profile }) {
  const lines = cvPreviewLines(profile);
  if (lines.length === 0) return null;
  return (
    <dl className="cv-summary">
      {lines.map((line) => (
        <div key={line.label}>
          <dt>{line.label}</dt>
          <dd>{line.value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface CvUploaderProps {
  /** Texte du bouton d'analyse. */
  label?: string;
  onDone?: (profile: Profile) => void;
}

export function CvUploader({ label, onDone }: CvUploaderProps) {
  const { profile, setProfile } = useAppState();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();

  const pickCv = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    setError(null);
    setDone(false);

    if (!cvMimeType(picked)) {
      setError("Format accepté : PDF, JPG, PNG ou WebP.");
      return;
    }
    if (picked.size > MAX_CV_BYTES) {
      setError("Le CV dépasse 5 Mo. Choisissez un fichier plus léger.");
      return;
    }
    setFile(picked);
  };

  const analyze = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || loading) return;

    const mimeType = cvMimeType(file);
    if (!mimeType) {
      setError("Format accepté : PDF, JPG, PNG ou WebP.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      let next: Profile;
      if (!apiEnabled) {
        next = {
          ...profile,
          cvSummary:
            profile.cvSummary ||
            `CV importé en mode démonstration : ${file.name}. L'analyse réelle se fait avec le serveur Kandid.`,
        };
      } else {
        const data = await readFileBase64(file);
        if (!data) {
          throw new Error("Lecture du CV impossible.");
        }
        const result = await api.extractCv({ fileName: file.name, mimeType, data });
        next = {
          ...profile,
          ...result.profile,
          name: result.profile.name || profile.name,
          email: profile.email || result.profile.email,
        };
      }
      setProfile(next);
      setFile(null);
      setDone(true);
      onDone?.(next);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Analyse du CV impossible. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="cv-uploader" onSubmit={analyze} noValidate>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={CV_ACCEPT}
        hidden
        onChange={pickCv}
      />

      {file ? (
        <div className="cv-file">
          <span className="cv-file-icon">
            <FileText size={18} />
          </span>
          <div className="cv-file-meta">
            <strong>{file.name}</strong>
            <small>{fileSizeLabel(file.size)}</small>
          </div>
          <button
            type="button"
            className="cv-file-remove"
            onClick={() => {
              setFile(null);
              setError(null);
            }}
            aria-label="Retirer le CV"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          id={`${inputId}-drop`}
          className="cv-drop"
          onClick={() => inputRef.current?.click()}
        >
          <span className="cv-drop-icon">
            <Upload size={20} />
          </span>
          <strong>Choisir mon CV</strong>
          <span>PDF, JPG, PNG ou WebP · 5 Mo maximum</span>
        </button>
      )}

      {file ? (
        <button
          type="button"
          className="link-btn cv-change"
          onClick={() => inputRef.current?.click()}
        >
          Changer de fichier
        </button>
      ) : null}

      {error ? (
        <span className="error-text">
          <AlertCircle size={13} />
          {error}
        </span>
      ) : null}

      {done ? (
        <div className="cv-done-head" role="status">
          <CheckCircle2 size={18} />
          <strong>CV analysé, votre profil est à jour.</strong>
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary btn-block" disabled={!file || loading}>
        {loading ? "Analyse de votre CV…" : label ?? (apiEnabled ? "Analyser mon CV" : "Importer mon CV")}
        <ArrowRight size={16} />
      </button>

      <div className="demo-note">
        <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
        {apiEnabled
          ? "Votre CV sert uniquement à remplir votre profil. Il n’est pas conservé après l’analyse."
          : "Mode démonstration : le CV n’est pas analysé et n’est pas conservé."}
      </div>
    </form>
  );
}
