import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Layers,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { LandingPreview } from "@/components/LandingPreview";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";

const BENEFITS = [
  {
    icon: Layers,
    title: "Suivi centralisé",
    text: "Emplois, bourses et programmes dans une seule liste. Filtrez par statut, par type ou par date limite.",
  },
  {
    icon: BellRing,
    title: "Relances au bon moment",
    text: "Chaque candidature a sa prochaine relance. Le tableau de bord vous montre ce qui arrive cette semaine.",
  },
  {
    icon: Sparkles,
    title: "Assistant IA",
    text: "Rédigez une lettre de motivation, préparez un entretien ou analysez une offre en quelques secondes.",
  },
  {
    icon: BarChart3,
    title: "Statistiques claires",
    text: "Suivez votre taux de réponse et l'évolution de vos envois sur six mois, sans tableur.",
  },
];

export default function HomePage() {
  return (
    <div className="page">
      <header className="nav">
        <div className="container nav-inner">
          <Logo />
          <nav className="nav-links" aria-label="Navigation du site">
            <a href="#benefices">Bénéfices</a>
            <a href="#apercu">Aperçu</a>
            <Link href="/connexion">Connexion</Link>
          </nav>
          <div className="nav-actions">
            <Link href="/connexion" className="btn btn-ghost btn-sm">
              Se connecter
            </Link>
            <Link href="/inscription" className="btn btn-primary btn-sm">
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="apercu">
          <div className="container hero-grid">
            <div>
              <Reveal>
                <span className="pill">
                  <span className="tag">Nouveau</span>
                  Assistant IA pour vos candidatures
                </span>
              </Reveal>

              <Reveal delay={0.06}>
                <h1>
                  Toutes vos candidatures,
                  <br />
                  <span className="gradient-text">un seul espace clair.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="hero-sub">
                  Kantchi postule à des postes de développeur et à des bourses en Suisse, en Suède et
                  dans des programmes d&apos;IA. Kandid garde chaque dossier en ordre, du premier
                  envoi jusqu&apos;à la réponse.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="hero-actions">
                  <Link href="/connexion" className="btn btn-primary">
                    Se connecter
                    <ArrowRight size={16} />
                  </Link>
                  <Link href="/inscription" className="btn btn-ghost">
                    Créer un compte
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.24}>
                <div className="hero-meta">
                  <span>
                    <ShieldCheck size={14} />
                    Données locales, aucun serveur
                  </span>
                  <span>
                    <Sparkles size={14} />
                    Interface 100 % en français
                  </span>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.2} y={22}>
              <LandingPreview />
            </Reveal>
          </div>
        </section>

        <section className="section" id="benefices">
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">
                <span className="dot" />
                Conçu pour aller vite
              </span>
              <h2>Moins de tableurs, plus de réponses.</h2>
              <p>
                Quatre outils simples pour suivre chaque dossier sérieusement, sans y passer vos
                soirées.
              </p>
            </Reveal>

            <div className="benefit-grid">
              {BENEFITS.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <Reveal key={benefit.title} delay={index * 0.06} className="glass glass-hover benefit">
                    <span className="benefit-icon">
                      <Icon size={18} strokeWidth={1.9} />
                    </span>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal>
              <div
                className="glass halo"
                style={{
                  padding: "34px 30px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 22,
                  justifyContent: "space-between",
                }}
              >
                <div style={{ maxWidth: 520 }}>
                  <h2 style={{ fontSize: "clamp(1.4rem, 2.6vw, 1.9rem)" }}>
                    Prêt à suivre votre prochaine candidature ?
                  </h2>
                  <p className="muted" style={{ marginTop: 10, fontSize: 14 }}>
                    Ouvrez le tableau de bord de démonstration avec 14 dossiers déjà remplis :
                    emplois à distance, bourses en Suisse et en Suède, programmes d&apos;IA.
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link href="/connexion" className="btn btn-primary">
                    Voir le tableau de bord
                    <ArrowRight size={16} />
                  </Link>
                  <Link href="/inscription" className="btn btn-ghost">
                    Créer un compte
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="container" style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", width: "100%" }}>
          <span>© 2026 Kandid · Cotonou, Bénin</span>
          <span>Projet de démonstration · aucune donnée envoyée</span>
        </div>
      </footer>
    </div>
  );
}
