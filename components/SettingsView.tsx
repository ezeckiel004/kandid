"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, LogOut, Moon, RotateCcw, Save, Sun } from "lucide-react";
import { initials, useAppState } from "./AppStateProvider";
import { storage } from "@/lib/storage";
import type { Profile } from "@/lib/types";

export function SettingsView() {
  const router = useRouter();
  const { profile, setProfile, preferences, setPreferences, resetDemo } = useAppState();
  const [draft, setDraft] = useState<Profile>(profile);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2600);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; email?: string } = {};
    if (draft.name.trim().length < 2) nextErrors.name = "Entrez votre nom complet.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) {
      nextErrors.email = "Entrez une adresse email valide.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setProfile({
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
      city: draft.city.trim(),
      targetRole: draft.targetRole.trim(),
    });
    setSaved(true);
  };

  const signOut = () => {
    storage.signOut();
    router.push("/");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Paramètres</h2>
          <p>Votre profil, l&apos;apparence et les notifications.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="panel-stack">
          <form className="glass settings-card" onSubmit={saveProfile}>
            <h3>Profil</h3>
            <p className="sub">Ces informations apparaissent dans l&apos;en-tête et dans l&apos;assistant.</p>

            <div className="avatar-row">
              <span className="avatar avatar-lg">{initials(draft.name || profile.name)}</span>
              <div>
                <strong>{draft.name || profile.name}</strong>
                <small>{draft.targetRole || profile.targetRole}</small>
              </div>
            </div>

            <div className="form-stack">
              <div className="field">
                <label htmlFor="name">Nom complet</label>
                <input
                  id="name"
                  className={`input${errors.name ? " invalid" : ""}`}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
                {errors.name ? <span className="error-text">{errors.name}</span> : null}
              </div>

              <div className="field">
                <label htmlFor="email">Adresse email</label>
                <input
                  id="email"
                  type="email"
                  className={`input${errors.email ? " invalid" : ""}`}
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                />
                {errors.email ? <span className="error-text">{errors.email}</span> : null}
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="city">Ville</label>
                  <input
                    id="city"
                    className="input"
                    value={draft.city}
                    onChange={(event) => setDraft({ ...draft, city: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="targetRole">Poste recherché</label>
                  <input
                    id="targetRole"
                    className="input"
                    value={draft.targetRole}
                    onChange={(event) => setDraft({ ...draft, targetRole: event.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="headline">Phrase de présentation</label>
                <input
                  id="headline"
                  className="input"
                  value={draft.headline}
                  onChange={(event) => setDraft({ ...draft, headline: event.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Save size={14} />
                  Enregistrer le profil
                </button>
              </div>
            </div>
          </form>

          <div className="glass settings-card">
            <h3>Préférences</h3>
            <p className="sub">L&apos;application reste simple : deux réglages utiles.</p>

            <div className="setting-row" style={{ paddingTop: 0 }}>
              <div>
                <strong>Apparence</strong>
                <small>Sombre par défaut. Le thème clair est disponible.</small>
              </div>
              <div className="theme-options" style={{ flex: "none", width: 176 }}>
                <button
                  type="button"
                  className={`theme-opt${preferences.theme === "dark" ? " active" : ""}`}
                  onClick={() => setPreferences({ ...preferences, theme: "dark" })}
                >
                  <span className="theme-swatch dark" />
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Moon size={12} /> Sombre
                  </span>
                </button>
                <button
                  type="button"
                  className={`theme-opt${preferences.theme === "light" ? " active" : ""}`}
                  onClick={() => setPreferences({ ...preferences, theme: "light" })}
                >
                  <span className="theme-swatch light" />
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Sun size={12} /> Clair
                  </span>
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <strong>Rappels de relance</strong>
                <small>Afficher les relances des sept prochains jours sur le tableau de bord.</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.notifications}
                aria-label="Rappels de relance"
                className={`switch${preferences.notifications ? " on" : ""}`}
                onClick={() =>
                  setPreferences({ ...preferences, notifications: !preferences.notifications })
                }
              />
            </div>

            <div className="setting-row">
              <div>
                <strong>Résumé hebdomadaire</strong>
                <small>Un récapitulatif des échéances et des réponses chaque lundi.</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.weeklyDigest}
                aria-label="Résumé hebdomadaire"
                className={`switch${preferences.weeklyDigest ? " on" : ""}`}
                onClick={() =>
                  setPreferences({ ...preferences, weeklyDigest: !preferences.weeklyDigest })
                }
              />
            </div>
          </div>
        </div>

        <div className="panel-stack">
          <div className="glass settings-card">
            <h3>Compte</h3>
            <p className="sub">Session de démonstration, sans serveur.</p>
            <div className="avatar-row" style={{ borderBottom: "none", paddingBottom: 0 }}>
              <span className="avatar">{initials(profile.name)}</span>
              <div>
                <strong>{profile.name}</strong>
                <small>{profile.email}</small>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-block" onClick={signOut} style={{ marginTop: 14 }}>
              <LogOut size={15} />
              Déconnexion
            </button>
          </div>

          <div className="glass settings-card danger-zone">
            <h3>Données de démonstration</h3>
            <p className="sub">
              Vos ajouts sont conservés dans ce navigateur. Vous pouvez revenir aux 14 dossiers
              d&apos;origine.
            </p>
            <button
              type="button"
              className="btn btn-danger btn-block"
              onClick={() => {
                if (window.confirm("Remplacer vos candidatures par les données de démonstration ?")) {
                  resetDemo();
                }
              }}
            >
              <RotateCcw size={15} />
              Réinitialiser les données
            </button>
          </div>

          <div className="glass settings-card">
            <h3>À propos</h3>
            <p className="sub" style={{ marginBottom: 0 }}>
              Kandid · version de démonstration. Aucune donnée ne quitte votre navigateur.
              Aucun mot de passe n&apos;est enregistré.
            </p>
          </div>
        </div>
      </div>

      {saved ? (
        <div className="saved-toast" role="status">
          <Check size={14} />
          Profil enregistré
        </div>
      ) : null}
    </>
  );
}
