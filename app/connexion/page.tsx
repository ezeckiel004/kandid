"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import { ApiError, api, apiEnabled, setApiToken } from "@/lib/api";
import { storage } from "@/lib/storage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ConnexionPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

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

  return (
    <AuthFrame
      mode="connexion"
      sideTitle={<>Reprenez le fil de <em>vos candidatures.</em></>}
      sideText="Vos relances, vos entretiens et vos dossiers de bourse vous attendent dans un espace unique, calme et lisible."
    >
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
          <span className="muted">Mot de passe oublié ?</span>
        </div>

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

      <p className="auth-alt">
        Pas encore de compte ? <Link href="/inscription">Créer un compte</Link>
      </p>
    </AuthFrame>
  );
}
