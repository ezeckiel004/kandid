import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BellRing, Star } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

const TICKER = [
  "Suivez chaque dossier",
  "Ne ratez plus une relance",
  "Emplois",
  "Bourses",
  "Programmes",
  "Un assistant pour vos lettres",
];

export function AuthFrame({
  children,
  sideTitle,
  sideText,
  mode,
}: {
  children: ReactNode;
  sideTitle: ReactNode;
  sideText: string;
  mode: "connexion" | "inscription";
}) {
  return (
    <div className="page auth-ed">
      <div className="authx">
        <aside className="authx-poster">
          <header className="authx-poster-top">
            <Logo />
            <span className="authx-issue">
              Espace candidatures <b>N° 01</b>
            </span>
          </header>

          <div className="authx-head">
            <p className="authx-kicker">
              <span />
              Emplois · Bourses · Programmes
            </p>
            <h2 className="authx-title">{sideTitle}</h2>
            <p className="authx-text">{sideText}</p>
          </div>

          <div className="authx-collage" aria-hidden="true">
            <figure className="authx-photo">
              <Image
                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80"
                alt=""
                fill
                sizes="(max-width: 980px) 0px, 46vw"
                priority
              />
            </figure>

            <div className="authx-ticket">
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

            <div className="authx-alert">
              <span className="authx-alert-ico">
                <BellRing size={14} />
              </span>
              <div>
                <b>Prochaine échéance</b>
                <span>Vibecre · dans 2 jours</span>
              </div>
              <ArrowUpRight size={15} />
            </div>

            <div className="authx-stamp">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path
                    id="authx-circle"
                    d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                  />
                </defs>
                <text>
                  <textPath href="#authx-circle" startOffset="0">
                    KANDID · SUIVI DE CANDIDATURES · EMPLOIS · BOURSES ·
                  </textPath>
                </text>
              </svg>
              <span>
                <Star size={20} fill="currentColor" />
              </span>
            </div>
          </div>

          <div className="authx-ribbon" aria-hidden="true">
            <div className="authx-marquee">
              {[0, 1].map((copy) => (
                <div className="authx-marquee-group" key={copy}>
                  {TICKER.map((item) => (
                    <span key={item}>
                      {item}
                      <i>✦</i>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <footer className="authx-poster-foot">
            <Link href="/" className="authx-back">
              <ArrowLeft size={15} />
              Retour à l&apos;accueil
            </Link>
            <span className="authx-caption">
              Kandid — le suivi de vos candidatures, sans les oublis.
            </span>
          </footer>
        </aside>

        <main className="authx-main">
          <div className="authx-main-top">
            <span className="authx-mobile-logo">
              <Logo href="/" />
            </span>
            <span className="authx-folio">
              {mode === "connexion" ? "Connexion" : "Inscription"} <i>/ 02</i>
            </span>
            <Link href="/" className="authx-back authx-back-mobile">
              <ArrowLeft size={14} />
              Accueil
            </Link>
          </div>

          <div className="authx-form">{children}</div>

          <p className="authx-legal">
            © 2026 Kandid · Démonstration locale — aucune donnée ne quitte votre navigateur.
          </p>
        </main>
      </div>
    </div>
  );
}
