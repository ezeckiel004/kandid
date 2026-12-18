import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeToggle } from "./ThemeToggle";

function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 2.5v27M2.5 16h27M6.5 6.5l19 19M25.5 6.5l-19 19"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const POINTS: Record<"connexion" | "inscription", string[]> = {
  connexion: [
    "Vos dossiers et relances au même endroit",
    "Statistiques claires sur six mois",
    "Assistant de rédaction intégré",
  ],
  inscription: [
    "Suivi centralisé des emplois et bourses",
    "Relances au bon moment",
    "Assistant pour vos lettres et entretiens",
  ],
};

export function AuthFrame({
  children,
  sideTitle,
  sideText,
  mode,
  cardTag,
}: {
  children: ReactNode;
  sideTitle: ReactNode;
  sideText: string;
  mode: "connexion" | "inscription";
  cardTag?: string;
}) {
  return (
    <div className="ka">
      <i className="ka-ring ka-r1" aria-hidden="true" />
      <i className="ka-ring ka-r2" aria-hidden="true" />

      <div className="ka-inner">
        <header className="ka-head">
          <span className="ka-tag">Espace candidatures</span>
          <Link href="/" className="ka-logo" aria-label="Kandid, accueil">
            <Mark />
            <span className="ka-word">
              Kandid<i>.</i>
            </span>
          </Link>
          <div className="ka-head-right">
            <ThemeToggle />
            <Link href="/" className="ka-back">
              <span className="dot">
                <ArrowLeft size={14} />
              </span>
              Retour à l&apos;accueil
            </Link>
          </div>
        </header>

        <main className="ka-main">
          <aside className="ka-side">
            <Mark className="ka-mark" />
            <span className="ka-eyebrow">Emplois · Bourses · Programmes</span>
            <h2>{sideTitle}</h2>
            <p className="ka-text">{sideText}</p>

            <div className="ka-ticket" aria-label="Aperçu de la démonstration">
              <div>
                <b>14</b>
                <span>dossiers suivis</span>
              </div>
              <div>
                <b>4</b>
                <span>relances prêtes</span>
              </div>
              <div>
                <b>0</b>
                <span>oubli</span>
              </div>
            </div>

            <ul className="ka-points">
              {POINTS[mode].map((point) => (
                <li key={point}>
                  <i aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </i>
                  {point}
                </li>
              ))}
            </ul>
          </aside>

          <section className="ka-card">
            <span className="ka-card-tag">
              {cardTag ?? (mode === "connexion" ? "Bon retour" : "Première visite")}
            </span>
            <div className="ka-form">{children}</div>
          </section>
        </main>

        <footer className="ka-foot">
          <span>© 2026 Kandid</span>
          <span>Démonstration locale — aucune donnée ne quitte votre navigateur.</span>
          <span>Cotonou, Bénin · 2026</span>
        </footer>
      </div>
    </div>
  );
}
