"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import { ApiError, api, apiEnabled, setApiToken } from "@/lib/api";
import { storage } from "@/lib/storage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_PATTERN = /^\d{6}$/;

type View = "login" | "reset-email" | "reset-code";

export default function ConnexionPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loginInfo, setLoginInfo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetInfo, setResetInfo] = useState<string | null>(null);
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
    const nextErrors: { email?: string; password?: string } = {};

    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Entrez une adresse email valide.";
    }
    if (password.length < 6) {
      nextErrors.password = "Le mot de passe doit contenir au moins 6 caractères.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    setLoginInfo(null);

    if (apiEnabled) {
      try {
        const data = await api.login({ email: email.trim(), password });
        setApiToken(data.token);
        storage.signIn();
        const profile = storage.loadProfile();
        storage.saveProfile({ ...profile, email: data.user.email, name: data.user.name });
        router.push("/dashboard");
      } catch (error) {
        setLoading(false);
        setErrors({
          password:
            error instanceof ApiError ? error.message : "Connexion impossible. Réessayez.",
        });
      }
      return;
    }

    storage.signIn();
    const profile = storage.loadProfile();
    storage.saveProfile({ ...profile, email: email.trim() });

    window.setTimeout(() => {
      router.push("/dashboard");
    }, 420);
  };

  const startReset = () => {
    setView("reset-email");
    setErrors({});
    setResetError(null);
    setResetInfo(null);
    setNewPassword("");
    setCode("");
    setLoginInfo(null);
  };

  const backToLogin = () => {
    setView("login");
    setResetError(null);
    setResetInfo(null);
    setCode("");
    setNewPassword("");
    setResendIn(0);
    setLoading(false);
  };

  const submitResetEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setResetError("Entrez une adresse email valide.");
      return;
    }

    setResetError(null);
    setLoading(true);
    try {
      const data = await api.requestPasswordResetCode({ email: email.trim() });
      setCode("");
      setNewPassword("");
      setResetInfo(null);
      setResendIn(data.resendAfterSeconds ?? 60);
      setView("reset-code");
    } catch (error) {
      setResetError(
        error instanceof ApiError ? error.message : "Envoi du code impossible. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resendResetCode = async () => {
    if (resendIn > 0 || loading) return;
    setResetError(null);
    setResetInfo(null);
    setLoading(true);
    try {
      const data = await api.requestPasswordResetCode({ email: email.trim() });
      setCode("");
      setResendIn(data.resendAfterSeconds ?? 60);
      setResetInfo("Un nouveau code vient d’être envoyé.");
    } catch (error) {
      setResetError(
        error instanceof ApiError ? error.message : "Envoi du code impossible. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitResetCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedCode = code.trim();

    if (!CODE_PATTERN.test(trimmedCode)) {
      setResetError("Entrez les 6 chiffres reçus par email.");
      return;
    }
    if (newPassword.length < 6) {
      setResetError("Choisissez un mot de passe de 6 caractères minimum.");
      return;
    }

    setResetError(null);
    setResetInfo(null);
    setLoading(true);
    try {
      await api.resetPassword({
        email: email.trim(),
        code: trimmedCode,
        password: newPassword,
      });
      setView("login");
      setPassword("");
      setCode("");
      setNewPassword("");
      setResendIn(0);
      setErrors({});
      setLoginInfo("Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.");
    } catch (error) {
      setResetError(
        error instanceof ApiError ? error.message : "Réinitialisation impossible. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const cardTag =
    view === "login" ? "Bon retour" : view === "reset-email" ? "Mot de passe oublié" : "Vérification";

  const sideTitle =
    view === "login" ? (
      <>
        Reprenez le fil de <em>vos candidatures.</em>
      </>
    ) : (
      <>
        Retrouvez l’accès à <em>votre espace.</em>
      </>
    );

  const sideText =
    view === "login"
      ? "Vos relances, vos entretiens et vos dossiers de bourse vous attendent dans un espace unique, calme et lisible."
      : "Un code à 6 chiffres envoyé par email protège la réinitialisation de votre mot de passe.";

  return (
    <AuthFrame mode="connexion" cardTag={cardTag} sideTitle={sideTitle} sideText={sideText}>
      {view === "login" ? (
        <>
          <h1>Se connecter</h1>
          <p>Accédez à votre suivi de candidatures.</p>

          <form className="form" onSubmit={submit} noValidate>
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
                  autoComplete="current-password"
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

            <div className="form-row">
              <label className="checkbox">
                <input type="checkbox" defaultChecked />
                Rester connecté
              </label>
              {apiEnabled ? (
                <button type="button" className="link-btn" onClick={startReset}>
                  Mot de passe oublié ?
                </button>
              ) : (
                <span className="muted">Mot de passe oublié ?</span>
              )}
            </div>

            {loginInfo ? (
              <div className="code-sent">
                <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
                {loginInfo}
              </div>
            ) : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Connexion…" : "Se connecter"}
              <ArrowRight size={16} />
            </button>

            <div className="demo-note">
              <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
              {apiEnabled
                ? "Connexion sécurisée par l’API Kandid. Vos candidatures sont enregistrées dans votre compte."
                : "Démonstration : aucune authentification réelle. Utilisez n’importe quel email et un mot de passe de 6 caractères."}
            </div>
          </form>
        </>
      ) : view === "reset-email" ? (
        <>
          <h1>Mot de passe oublié</h1>
          <p>Entrez l’adresse email de votre compte. Vous recevrez un code à 6 chiffres.</p>

          <form className="form" onSubmit={submitResetEmail} noValidate>
            <div className="field">
              <label htmlFor="reset-email">Adresse email</label>
              <div className="input-icon">
                <Mail size={16} />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  className={`input${resetError ? " invalid" : ""}`}
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(resetError)}
                />
              </div>
              {resetError ? (
                <span className="error-text">
                  <AlertCircle size={13} />
                  {resetError}
                </span>
              ) : null}
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Envoi du code…" : "Recevoir mon code"}
              <ArrowRight size={16} />
            </button>

            <div className="code-actions">
              <button type="button" className="link-btn" onClick={backToLogin} disabled={loading}>
                Retour à la connexion
              </button>
            </div>

            <div className="demo-note">
              <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
              Le code est valable 10 minutes. Si aucun compte n’est associé à cette adresse, aucun
              email n’est envoyé.
            </div>
          </form>
        </>
      ) : (
        <>
          <h1>Nouveau mot de passe</h1>
          <p>
            Saisissez le code envoyé à <strong>{email.trim()}</strong> et choisissez un nouveau mot
            de passe.
          </p>

          <form className="form" onSubmit={submitResetCode} noValidate>
            <div className="field">
              <label htmlFor="reset-code">
                Code de vérification
                <span className="hint">6 chiffres</span>
              </label>
              <input
                id="reset-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                className="input code-input"
                placeholder="••••••"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </div>

            <div className="field">
              <label htmlFor="new-password">
                Nouveau mot de passe
                <span className="hint">6 caractères minimum</span>
              </label>
              <div className="input-icon">
                <Lock size={16} />
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className={`input${resetError ? " invalid" : ""}`}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="toggle-pass"
                  onClick={() => setShowNewPassword((value) => !value)}
                  aria-label={
                    showNewPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"
                  }
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {resetError ? (
              <span className="error-text">
                <AlertCircle size={13} />
                {resetError}
              </span>
            ) : null}

            {resetInfo ? (
              <div className="code-sent">
                <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
                {resetInfo}
              </div>
            ) : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Vérification…" : "Réinitialiser mon mot de passe"}
              <ArrowRight size={16} />
            </button>

            <div className="code-actions">
              <button type="button" className="link-btn" onClick={backToLogin} disabled={loading}>
                Retour à la connexion
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={resendResetCode}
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
        Pas encore de compte ? <Link href="/inscription">Créer un compte</Link>
      </p>
    </AuthFrame>
  );
}
