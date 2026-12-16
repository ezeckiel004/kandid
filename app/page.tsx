import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Briefcase,
  Check,
  ChevronDown,
  Cpu,
  GraduationCap,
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

const STEPS = [
  {
    num: "01",
    title: "Ajoutez la candidature",
    text: "Poste, bourse ou programme : entrez le titre, l'organisme et la date limite. Tout reste enregistré dans votre navigateur.",
  },
  {
    num: "02",
    title: "Suivez l'avancement",
    text: "Déplacez chaque dossier dans le kanban, de « à préparer » à « réponse ». Les relances arrivent au bon moment.",
  },
  {
    num: "03",
    title: "Préparez avec l'assistant",
    text: "Demandez une lettre, une analyse d'offre ou une simulation d'entretien. L'assistant répond tout de suite.",
  },
];

const TYPES = [
  {
    icon: Briefcase,
    title: "Emplois",
    text: "CDI, stage, alternance ou poste à distance. Gardez le contact, le lieu et la prochaine relance au même endroit.",
  },
  {
    icon: GraduationCap,
    title: "Bourses",
    text: "Bourses en Suisse, en Suède ou ailleurs. Suivez les pièces à fournir et la date limite sans rien manquer.",
  },
  {
    icon: Cpu,
    title: "Programmes d'IA",
    text: "Formations, fellowships et programmes de recherche. Comparez les échéances avant de rédiger.",
  },
];

const AI_POINTS = [
  "Lettre de motivation adaptée à l'offre",
  "Analyse des points forts et des manques",
  "Questions d'entretien et réponses types",
  "Message de relance après deux semaines",
];

const FAQ = [
  {
    q: "Où sont stockées mes données ?",
    a: "Dans le stockage local de votre navigateur (localStorage). Rien n'est envoyé à un serveur et rien n'est partagé.",
  },
  {
    q: "L'assistant IA utilise-t-il une vraie IA ?",
    a: "Non. Cette démonstration reproduit des réponses par règles. Aucune clé API n'est nécessaire.",
  },
  {
    q: "Puis-je utiliser Kandid sur mon téléphone ?",
    a: "Oui. L'interface s'adapte aux écrans dès 390 px de large, en thème sombre ou clair.",
  },
  {
    q: "Comment retrouver la démonstration ?",
    a: "À la première ouverture, 14 candidatures d'exemple sont chargées. La page Paramètres permet de revenir à cette démo à tout moment.",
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
            <a href="#etapes">Étapes</a>
            <a href="#assistant">Assistant IA</a>
            <a href="#faq">FAQ</a>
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
                  Vous postulez à des postes de développeur, à des bourses en Suisse et en Suède et à
                  des programmes d&apos;IA. Kandid garde chaque dossier en ordre, du premier envoi
                  jusqu&apos;à la réponse.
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

        <section className="section" id="types" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">
                <span className="dot" />
                Un seul suivi
              </span>
              <h2>Emplois, bourses, programmes : même méthode.</h2>
              <p>
                Chaque type de candidature a ses dates et ses pièces. Kandid les traite avec la même
                rigueur.
              </p>
            </Reveal>

            <div className="types-grid">
              {TYPES.map((type, index) => {
                const Icon = type.icon;
                return (
                  <Reveal key={type.title} delay={index * 0.06} className="glass glass-hover type-card">
                    <span className="benefit-icon">
                      <Icon size={18} strokeWidth={1.9} />
                    </span>
                    <h3>{type.title}</h3>
                    <p>{type.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section" id="etapes" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">
                <span className="dot" />
                Trois étapes
              </span>
              <h2>De l&apos;offre repérée à la réponse, sans rien oublier.</h2>
              <p>Pas de configuration compliquée : ouvrez le tableau de bord et commencez.</p>
            </Reveal>

            <div className="steps">
              {STEPS.map((step, index) => (
                <Reveal key={step.num} delay={index * 0.06} className="glass glass-hover step">
                  <span className="step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="assistant" style={{ paddingTop: 0 }}>
          <div className="container ai-grid">
            <Reveal>
              <span className="eyebrow">
                <span className="dot" />
                Assistant intégré
              </span>
              <h2 style={{ fontSize: "clamp(1.7rem, 3.2vw, 2.3rem)", marginTop: 12 }}>
                Un coup de main pour chaque message.
              </h2>
              <p className="muted" style={{ marginTop: 12, fontSize: 15 }}>
                Décrivez l&apos;offre ou choisissez une action. L&apos;assistant prépare une base
                que vous pouvez copier et adapter.
              </p>
              <ul className="ai-list">
                {AI_POINTS.map((point) => (
                  <li key={point}>
                    <Check size={15} strokeWidth={2.4} />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1} y={18}>
              <div className="glass halo ai-demo">
                <div className="ai-bubble user">
                  <strong>Vous</strong>
                  Rédige une lettre courte pour un poste de développeur frontend à distance.
                </div>
                <div className="ai-bubble">
                  <strong>Kandid</strong>
                  Madame, Monsieur, votre offre de développeur frontend à distance correspond à mon
                  expérience en React et TypeScript. J&apos;ai livré plusieurs interfaces
                  accessibles et je travaille facilement avec une équipe répartie. Je serais ravi
                  d&apos;échanger sur votre projet.
                </div>
                <div className="ai-bubble user">
                  <strong>Vous</strong>
                  Quelles questions préparer pour l&apos;entretien ?
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">
                <span className="dot" />
                Questions fréquentes
              </span>
              <h2>Ce qu&apos;il faut savoir avant de commencer.</h2>
            </Reveal>

            <div className="faq-grid">
              {FAQ.map((item, index) => (
                <Reveal key={item.q} delay={index * 0.05}>
                  <details className="faq-item">
                    <summary>
                      {item.q}
                      <ChevronDown size={16} />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                </Reveal>
              ))}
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
