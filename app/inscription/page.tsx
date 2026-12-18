"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import { ApiError, api, apiEnabled, setApiToken } from "@/lib/api";
import { storage } from "@/lib/storage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_PATTERN = /^\d{6}$/;

interface Errors {
  name?: string;
  email?: string;
  password?: string;
}

export default function InscriptionPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "code">("form");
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

    setLoading(true);
    const profile = storage.loadProfile();
    storage.saveProfile({ ...profile, name: name.trim(), email: email.trim() });
    storage.signIn();

    window.setTimeout(() => {
      router.push("/dashboard");
    }, 420);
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
      router.push("/dashboard");
    } catch (error) {
      setLoading(false);
      setCodeError(
        error instanceof ApiError ? error.message : "Vérification impossible. Réessayez.",
      );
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
                ? "Un code de vérification à 6 chiffres sera envoyé à votre adresse email. Le compte est créé après validation du code."
                : "Démonstration : le compte reste dans votre navigateur. Aucun mot de passe n’est envoyé ni stocké."}
            </div>
          </form>
        </>
      ) : (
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
              {loading ? "Vérification…" : "Vérifier et créer mon compte"}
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
      )}

      <p className="auth-alt">
        Déjà inscrit ? <Link href="/connexion">Se connecter</Link>
      </p>
    </AuthFrame>
  );
}
