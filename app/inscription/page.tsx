"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Upload,
  User,
  X,
} from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import { ApiError, api, apiEnabled, setApiToken } from "@/lib/api";
import { storage } from "@/lib/storage";
import type { Profile } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_PATTERN = /^\d{6}$/;
const CV_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const MAX_CV_BYTES = 5 * 1024 * 1024;

type CvMimeType = "application/pdf" | "image/jpeg" | "image/png" | "image/webp";

function cvMimeType(file: File): CvMimeType | null {
  if (CV_MIME_TYPES.includes(file.type)) return file.type as CvMimeType;
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  return null;
}

function readFileBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result ?? "");
      const comma = value.indexOf(",");
      resolve(comma >= 0 ? value.slice(comma + 1) : "");
    };
    reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
    reader.readAsDataURL(file);
  });
}

function fileSizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

interface Errors {
  name?: string;
  email?: string;
  password?: string;
}

export default function InscriptionPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "code" | "cv">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [loading, setLoading] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvProfile, setCvProfile] = useState<Profile | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setInterval(() => {
      setResendIn((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Errors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Entrez votre nom complet.";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Entrez une adresse email valide.";
    }
    if (password.length < 6) {
      nextErrors.password = "Choisissez un mot de passe de 6 caractères minimum.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFormError(null);

    if (apiEnabled) {
      setLoading(true);
      try {
        const data = await api.requestRegisterCode({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        setCode("");
        setCodeError(null);
        setInfo(null);
        setResendIn(data.resendAfterSeconds ?? 60);
        setStep("code");
      } catch (error) {
        const message =
          error instanceof ApiError ? error.message : "Envoi du code impossible. Réessayez.";
        if (error instanceof ApiError && error.status === 409) {
          setErrors({ email: message });
        } else {
          setFormError(message);
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    const profile = storage.loadProfile();
    storage.saveProfile({ ...profile, name: name.trim(), email: email.trim() });
    setCvFile(null);
    setCvError(null);
    setCvProfile(null);
    setStep("cv");
  };

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!CODE_PATTERN.test(trimmed)) {
      setCodeError("Entrez les 6 chiffres reçus par email.");
      return;
    }

    setCodeError(null);
    setInfo(null);
    setLoading(true);
    try {
      const data = await api.register({ email: email.trim(), code: trimmed });
      setApiToken(data.token);
      storage.signIn();
      const profile = storage.loadProfile();
      storage.saveProfile({ ...profile, name: data.user.name, email: data.user.email });
      setCvFile(null);
      setCvError(null);
      setCvProfile(null);
      setStep("cv");
    } catch (error) {
      setCodeError(
        error instanceof ApiError ? error.message : "Vérification impossible. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (resendIn > 0 || loading) return;
    setCodeError(null);
    setInfo(null);
    setLoading(true);
    try {
      const data = await api.requestRegisterCode({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setCode("");
      setResendIn(data.resendAfterSeconds ?? 60);
      setInfo("Un nouveau code vient d’être envoyé.");
    } catch (error) {
      setCodeError(
        error instanceof ApiError ? error.message : "Envoi du code impossible. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const backToForm = () => {
    setStep("form");
    setCode("");
    setCodeError(null);
    setInfo(null);
  };

  const pickCv = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setCvError(null);
    setCvProfile(null);

    if (!cvMimeType(file)) {
      setCvError("Format accepté : PDF, JPG, PNG ou WebP.");
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setCvError("Le CV dépasse 5 Mo. Choisissez un fichier plus léger.");
      return;
    }
    setCvFile(file);
  };

  const analyzeCv = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cvFile || cvLoading) return;
    setCvError(null);

    if (!apiEnabled) {
      const profile = storage.loadProfile();
      storage.saveProfile({
        ...profile,
        name: name.trim() || profile.name,
        email: email.trim() || profile.email,
      });
      storage.signIn();
      setCvLoading(true);
      window.setTimeout(() => router.push("/dashboard"), 380);
      return;
    }

    const mimeType = cvMimeType(cvFile);
    if (!mimeType) {
      setCvError("Format accepté : PDF, JPG, PNG ou WebP.");
      return;
    }

    setCvLoading(true);
    try {
      const data = await readFileBase64(cvFile);
      if (!data) {
        throw new Error("Lecture du CV impossible.");
      }
      const result = await api.extractCv({ fileName: cvFile.name, mimeType, data });
      const current = storage.loadProfile();
      const profile: Profile = {
        ...result.profile,
        name: result.profile.name || name.trim() || current.name,
        email: result.profile.email || email.trim() || current.email,
      };
      storage.saveProfile(profile);
      setCvProfile(profile);
    } catch (error) {
      setCvError(
        error instanceof ApiError
          ? error.message
          : "Analyse du CV impossible. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setCvLoading(false);
    }
  };

  const previewLines = cvProfile
    ? [
        { label: "Poste ciblé", value: cvProfile.targetRole },
        { label: "Ville", value: cvProfile.city },
        { label: "Téléphone", value: cvProfile.phone },
        { label: "Compétences", value: cvProfile.skills },
        { label: "Expériences", value: cvProfile.experience },
        { label: "Formation", value: cvProfile.education },
        { label: "Langues", value: cvProfile.languages },
      ].filter((item) => item.value.trim().length > 0)
    : [];

  return (
    <AuthFrame
      mode="inscription"
      sideTitle={<>Un espace clair pour <em>toutes vos candidatures.</em></>}
      sideText="Emplois, bourses et programmes : suivez chaque dossier et laissez l'assistant vous aider à écrire et à préparer vos entretiens."
    >
      {step === "form" ? (
        <>
          <h1>Créer mon compte</h1>
          <p>Quelques secondes suffisent pour commencer.</p>

          <form className="form" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="name">Nom complet</label>
              <div className="input-icon">
                <User size={16} />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  className={`input${errors.name ? " invalid" : ""}`}
                  placeholder="Votre nom complet"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                />
              </div>
              {errors.name ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {errors.name}
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="email">Adresse email</label>
              <div className="input-icon">
                <Mail size={16} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={`input${errors.email ? " invalid" : ""}`}
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                />
              </div>
              {errors.email ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {errors.email}
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="password">
                Mot de passe
                <span className="hint">6 caractères minimum</span>
              </label>
              <div className="input-icon">
                <Lock size={16} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className={`input${errors.password ? " invalid" : ""}`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="toggle-pass"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {errors.password}
                </span>
              ) : null}
            </div>

            <label className="checkbox">
              <input type="checkbox" defaultChecked />
              J&apos;accepte de recevoir des rappels de relance
            </label>

            {formError ? (
              <span className="error-text">
                <AlertCircle size={13} />
                {formError}
              </span>
            ) : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Envoi du code…" : apiEnabled ? "Recevoir mon code" : "Créer mon compte"}
              <ArrowRight size={16} />
            </button>

            <div className="demo-note">
              <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
              {apiEnabled
                ? "Un code de vérification à 6 chiffres sera envoyé à votre adresse email. Vous ajouterez votre CV juste après pour remplir votre profil."
                : "Démonstration : le compte reste dans votre navigateur. Aucun mot de passe n’est envoyé ni stocké."}
            </div>
          </form>
        </>
      ) : step === "code" ? (
        <>
          <h1>Vérifiez votre email</h1>
          <p>
            Saisissez le code à 6 chiffres envoyé à <strong>{email.trim()}</strong>. Il est
            valable 10 minutes.
          </p>

          <form className="form" onSubmit={verify} noValidate>
            <div className="field">
              <label htmlFor="code">
                Code de vérification
                <span className="hint">6 chiffres</span>
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                className={`input code-input${codeError ? " invalid" : ""}`}
                placeholder="••••••"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                aria-invalid={Boolean(codeError)}
              />
              {codeError ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {codeError}
                </span>
              ) : null}
            </div>

            {info ? (
              <div className="code-sent">
                <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
                {info}
              </div>
            ) : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Vérification…" : "Vérifier et continuer"}
              <ArrowRight size={16} />
            </button>

            <div className="code-actions">
              <button type="button" className="link-btn" onClick={backToForm} disabled={loading}>
                Modifier mes informations
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={resend}
                disabled={resendIn > 0 || loading}
              >
                {resendIn > 0 ? `Renvoyer le code (${resendIn} s)` : "Renvoyer le code"}
              </button>
            </div>

            <div className="demo-note">
              <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
              Pensez à vérifier vos courriers indésirables. Le code ne peut servir qu’une seule
              fois.
            </div>
          </form>
        </>
      ) : (
        <>
          <h1>Ajoutez votre CV</h1>
          <p>
            Votre assistant lit votre CV pour remplir votre profil : formation, expériences,
            compétences et langues. Vous n&apos;aurez plus à répéter ces informations dans le
            chat.
          </p>

          {cvProfile ? (
            <div className="cv-done">
              <div className="cv-done-head">
                <CheckCircle2 size={18} />
                <strong>Votre profil est prêt</strong>
              </div>
              <p className="cv-done-text">
                Voici ce qui a été repris de votre CV. Vous pouvez modifier ces informations dans
                les paramètres.
              </p>
              {previewLines.length > 0 ? (
                <dl className="cv-summary">
                  {previewLines.map((line) => (
                    <div key={line.label}>
                      <dt>{line.label}</dt>
                      <dd>{line.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => router.push("/dashboard")}
              >
                Ouvrir mon espace
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <form className="form" onSubmit={analyzeCv} noValidate>
              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                hidden
                onChange={pickCv}
              />

              <div className="field">
                <label htmlFor="cv-file">
                  Votre CV
                  <span className="hint">Obligatoire</span>
                </label>
                {cvFile ? (
                  <div className="cv-file">
                    <span className="cv-file-icon">
                      <FileText size={18} />
                    </span>
                    <div className="cv-file-meta">
                      <strong>{cvFile.name}</strong>
                      <small>{fileSizeLabel(cvFile.size)}</small>
                    </div>
                    <button
                      type="button"
                      className="cv-file-remove"
                      onClick={() => {
                        setCvFile(null);
                        setCvError(null);
                      }}
                      aria-label="Retirer le CV"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    id="cv-file"
                    className="cv-drop"
                    onClick={() => cvInputRef.current?.click()}
                  >
                    <span className="cv-drop-icon">
                      <Upload size={20} />
                    </span>
                    <strong>Choisir mon CV</strong>
                    <span>PDF, JPG, PNG ou WebP · 5 Mo maximum</span>
                  </button>
                )}
                {cvFile ? (
                  <button
                    type="button"
                    className="link-btn cv-change"
                    onClick={() => cvInputRef.current?.click()}
                  >
                    Changer de fichier
                  </button>
                ) : null}
              </div>

              {cvError ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {cvError}
                </span>
              ) : null}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={!cvFile || cvLoading}
              >
                {cvLoading ? "Analyse de votre CV…" : apiEnabled ? "Analyser mon CV et terminer" : "Terminer"}
                <ArrowRight size={16} />
              </button>

              {cvError ? (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => router.push("/dashboard")}
                >
                  Continuer sans analyse pour le moment
                </button>
              ) : null}

              <div className="demo-note">
                <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
                {apiEnabled
                  ? "Votre CV sert uniquement à remplir votre profil. Il n’est pas conservé après l’analyse."
                  : "Mode démonstration : le CV n’est pas analysé et n’est pas conservé."}
              </div>
            </form>
          )}
        </>
      )}

      <p className="auth-alt">
        Déjà inscrit ? <Link href="/connexion">Se connecter</Link>
      </p>
    </AuthFrame>
  );
}
