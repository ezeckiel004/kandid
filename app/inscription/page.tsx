"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import { ApiError, api, apiEnabled, setApiToken } from "@/lib/api";
import { storage } from "@/lib/storage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Errors {
  name?: string;
  email?: string;
  password?: string;
}

export default function InscriptionPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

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

    setLoading(true);

    if (apiEnabled) {
      try {
        const data = await api.register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        setApiToken(data.token);
        storage.signIn();
        const profile = storage.loadProfile();
        storage.saveProfile({ ...profile, name: data.user.name, email: data.user.email });
        router.push("/dashboard");
      } catch (error) {
        setLoading(false);
        setErrors({
          email:
            error instanceof ApiError ? error.message : "Création du compte impossible. Réessayez.",
        });
      }
      return;
    }

    const profile = storage.loadProfile();
    storage.saveProfile({ ...profile, name: name.trim(), email: email.trim() });
    storage.signIn();

    window.setTimeout(() => {
      router.push("/dashboard");
    }, 420);
  };

  return (
    <AuthFrame
      mode="inscription"
      sideTitle={<>Un espace clair pour <em>toutes vos candidatures.</em></>}
      sideText="Emplois, bourses et programmes : suivez chaque dossier et laissez l'assistant vous aider à écrire et à préparer vos entretiens."
    >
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
              placeholder="Kantchi Ezéckiel"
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

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Création…" : "Créer mon compte"}
          <ArrowRight size={16} />
        </button>

        <div className="demo-note">
          <AlertCircle size={14} style={{ flex: "none", marginTop: 2 }} />
          {apiEnabled
            ? "Compte sécurisé par l’API Kandid. Le mot de passe est chiffré avant enregistrement."
            : "Démonstration : le compte reste dans votre navigateur. Aucun mot de passe n’est envoyé ni stocké."}
        </div>
      </form>

      <p className="auth-alt">
        Déjà inscrit ? <Link href="/connexion">Se connecter</Link>
      </p>
    </AuthFrame>
  );
}
