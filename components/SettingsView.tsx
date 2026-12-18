"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, LogOut, Moon, Save, Sun } from "lucide-react";
import { initials, useAppState } from "./AppStateProvider";
import { CvSummary, CvUploader } from "./CvUploader";
import { hasCv } from "@/lib/cv";
import { storage } from "@/lib/storage";
import type { Profile } from "@/lib/types";

export function SettingsView() {
  const router = useRouter();
  const { profile, setProfile, preferences, setPreferences } = useAppState();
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
      headline: draft.headline.trim(),
      phone: draft.phone.trim(),
      skills: draft.skills.trim(),
      experience: draft.experience.trim(),
      education: draft.education.trim(),
      languages: draft.languages.trim(),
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
          <div className="glass settings-card">
            <h3>Mon CV</h3>
            <p className="sub">
              Ajoutez ou remplacez votre CV. L&apos;assistant lit votre parcours pour éviter de
              vous demander les mêmes informations dans le chat.
            </p>
            {hasCv(profile) ? (
              <CvSummary profile={profile} />
            ) : (
              <div className="cv-required">
                <AlertCircle size={15} />
                <span>
                  Aucun CV importé. L&apos;import de votre CV est obligatoire pour utiliser votre
                  espace.
                </span>
              </div>
            )}
            <CvUploader label={hasCv(profile) ? "Remplacer mon CV" : "Importer mon CV"} />
          </div>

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

              <div className="cv-edit-head">
                <strong>Informations issues du CV</strong>
                <span>Corrigez ici les informations lues par l&apos;assistant.</span>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="phone">Téléphone</label>
                  <input
                    id="phone"
                    type="tel"
                    className="input"
                    maxLength={40}
                    value={draft.phone}
                    onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="languages">Langues</label>
                  <input
                    id="languages"
                    className="input"
                    maxLength={300}
                    value={draft.languages}
                    onChange={(event) => setDraft({ ...draft, languages: event.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="skills">Compétences</label>
                <textarea
                  id="skills"
                  className="textarea"
                  rows={3}
                  maxLength={2000}
                  value={draft.skills}
                  onChange={(event) => setDraft({ ...draft, skills: event.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="experience">Expériences</label>
                <textarea
                  id="experience"
                  className="textarea"
                  rows={6}
                  maxLength={6000}
                  value={draft.experience}
                  onChange={(event) => setDraft({ ...draft, experience: event.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="education">Formation</label>
                <textarea
                  id="education"
                  className="textarea"
                  rows={4}
                  maxLength={3000}
                  value={draft.education}
                  onChange={(event) => setDraft({ ...draft, education: event.target.value })}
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
            <p className="sub">Session de démonstration, sans authentification.</p>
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

          <div className="glass settings-card">
            <h3>À propos</h3>
            <p className="sub" style={{ marginBottom: 0 }}>
              Kandid · version de démonstration. Les candidatures sont enregistrées dans une base
              de données Postgres. Aucun mot de passe n&apos;est enregistré.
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
