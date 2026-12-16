import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Briefcase,
  Check,
  ChevronDown,
  Cpu,
  GraduationCap,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LandingPreview } from "@/components/LandingPreview";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";

const TICKER = [
  "Emplois",
  "Bourses",
  "Programmes d'IA",
  "Stages",
  "Alternance",
  "Fellowships",
  "Postes à distance",
];

const TYPES = [
  {
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Bureau moderne et lumineux",
    tag: "Emplois",
    icon: Briefcase,
    title: "Emplois",
    text: "CDI, stage, alternance ou poste à distance. Gardez le contact, le lieu et la prochaine relance au même endroit.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Diplômés qui lancent leurs chapeaux en l'air",
    tag: "Bourses",
    icon: GraduationCap,
    title: "Bourses",
    text: "Bourses en Suisse, en Suède ou ailleurs. Suivez les pièces à fournir et la date limite sans rien manquer.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Carte électronique en gros plan",
    tag: "Programmes",
    icon: Cpu,
    title: "Programmes d'IA",
    text: "Formations, fellowships et programmes de recherche. Comparez les échéances avant de rédiger.",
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

const AI_POINTS = [
  "Lettre de motivation adaptée à l'offre",
  "Analyse des points forts et des manques",
  "Questions d'entretien et réponses types",
  "Message de relance après deux semaines",
];

const NUMBERS = [
  { value: "14", label: "dossiers de démonstration" },
  { value: "6", label: "statuts de suivi" },
  { value: "6 mois", label: "d'historique visuel" },
  { value: "100 %", label: "local, aucun serveur" },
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

const BARS = [38, 62, 48, 80, 58, 92];

export default function HomePage() {
  return (
    <div className="page">
      <header className="nav">
        <div className="container nav-inner">
          <Logo />
          <nav className="nav-links" aria-label="Navigation du site">
            <a href="#benefices">Bénéfices</a>
            <a href="#types">Types</a>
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
          <div className="hero-glow" aria-hidden="true" />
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

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...TICKER, ...TICKER].map((item, index) => (
              <span key={`${item}-${index}`}>
                {item}
                <i />
              </span>
            ))}
          </div>
        </div>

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

            <div className="bento">
              <Reveal className="glass glass-hover bento-card bento-wide">
                <span className="bento-icon">
                  <Layers size={18} strokeWidth={1.9} />
                </span>
                <h3>Suivi centralisé</h3>
                <p>
                  Emplois, bourses et programmes dans une seule liste. Filtrez par statut, par type
                  ou par date limite.
                </p>
                <div className="bento-viz">
                  <div className="bento-row">
                    <span className="dotc" />
                    Développeur frontend · à distance
                    <small>Entretien</small>
                  </div>
                  <div className="bento-row">
                    <span className="dotc violet" />
                    Bourse ETH Zurich · master
                    <small>Envoyée</small>
                  </div>
                  <div className="bento-row">
                    <span className="dotc amber" />
                    Programme IA · KTH Suède
                    <small>Relance J+3</small>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.06} className="glass glass-hover bento-card">
                <span className="bento-icon emerald">
                  <BellRing size={18} strokeWidth={1.9} />
                </span>
                <h3>Relances au bon moment</h3>
                <p>
                  Chaque candidature a sa prochaine relance. Le tableau de bord vous montre ce qui
                  arrive cette semaine.
                </p>
                <div className="bento-chip">
                  <BellRing size={13} />
                  Prochaine relance dans 3 jours
                </div>
              </Reveal>

              <Reveal delay={0.06} className="glass glass-hover bento-card">
                <span className="bento-icon violet">
                  <Sparkles size={18} strokeWidth={1.9} />
                </span>
                <h3>Assistant IA</h3>
                <p>
                  Rédigez une lettre de motivation, préparez un entretien ou analysez une offre en
                  quelques secondes.
                </p>
                <div className="bento-chip">
                  <Sparkles size={13} />
                  Lettre prête en 5 secondes
                </div>
              </Reveal>

              <Reveal delay={0.12} className="glass glass-hover bento-card bento-wide">
                <span className="bento-icon amber">
                  <BarChart3 size={18} strokeWidth={1.9} />
                </span>
                <h3>Statistiques claires</h3>
                <p>
                  Suivez votre taux de réponse et l&apos;évolution de vos envois sur six mois, sans
                  tableur.
                </p>
                <div className="bento-bars" aria-hidden="true">
                  {BARS.map((height, index) => (
                    <i key={index} style={{ height: `${height}%` }} />
                  ))}
                </div>
              </Reveal>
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
                  <Reveal key={type.title} delay={index * 0.07} className="glass glass-hover type-card">
                    <div className="type-media">
                      <Image
                        src={type.image}
                        alt={type.alt}
                        fill
                        sizes="(max-width: 720px) 100vw, 33vw"
                      />
                      <span className="type-tag">
                        <Icon size={13} />
                        {type.tag}
                      </span>
                    </div>
                    <div className="type-body">
                      <h3>{type.title}</h3>
                      <p>{type.text}</p>
                      <Link href="/connexion" className="type-link">
                        Voir un exemple
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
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
              <div className="ai-demo-wrap">
                <div className="ai-demo-glow" aria-hidden="true" />
                <div className="glass halo ai-demo">
                  <div className="ai-bubble user">
                    <strong>Vous</strong>
                    Rédige une lettre courte pour un poste de développeur frontend à distance.
                  </div>
                  <div className="ai-bubble">
                    <strong>Kandid</strong>
                    Madame, Monsieur, votre offre de développeur frontend à distance correspond à
                    mon expérience en React et TypeScript. J&apos;ai livré plusieurs interfaces
                    accessibles et je travaille facilement avec une équipe répartie. Je serais ravi
                    d&apos;échanger sur votre projet.
                  </div>
                  <div className="ai-bubble user">
                    <strong>Vous</strong>
                    Quelles questions préparer pour l&apos;entretien ?
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal>
              <div className="numbers-band">
                {NUMBERS.map((item) => (
                  <div key={item.label} className="number-cell">
                    <b>{item.value}</b>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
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
                <Reveal key={step.num} delay={index * 0.07} className="glass glass-hover step">
                  <span className="step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              ))}
            </div>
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
              <div className="cta-banner">
                <Image
                  src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&q=80&auto=format&fit=crop&h=600"
                  alt=""
                  fill
                  sizes="100vw"
                />
                <div className="cta-content">
                  <span className="pill">
                    <span className="tag">Démo</span>
                    14 dossiers prêts à explorer
                  </span>
                  <h2>Prêt à suivre votre prochaine candidature ?</h2>
                  <p>
                    Ouvrez le tableau de bord de démonstration : emplois à distance, bourses en
                    Suisse et en Suède, programmes d&apos;IA.
                  </p>
                  <div className="cta-actions">
                    <Link href="/connexion" className="btn btn-primary">
                      Voir le tableau de bord
                      <ArrowRight size={16} />
                    </Link>
                    <Link href="/inscription" className="btn btn-ghost">
                      Créer un compte
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Logo />
              <p>
                Kandid réunit vos candidatures d&apos;emploi, de bourse et de programme dans un seul
                espace, avec un assistant pour vos lettres et vos entretiens.
              </p>
              <span className="footer-badge">
                <ShieldCheck size={13} />
                Données stockées dans votre navigateur
              </span>
            </div>

            <div className="footer-col">
              <h4>Produit</h4>
              <a href="#benefices">Bénéfices</a>
              <a href="#types">Types de candidatures</a>
              <a href="#assistant">Assistant IA</a>
              <a href="#etapes">Comment ça marche</a>
            </div>

            <div className="footer-col">
              <h4>Compte</h4>
              <Link href="/connexion">Se connecter</Link>
              <Link href="/inscription">Créer un compte</Link>
              <Link href="/dashboard">Tableau de bord</Link>
              <Link href="/dashboard/parametres">Paramètres</Link>
            </div>

            <div className="footer-col">
              <h4>Plus</h4>
              <a href="#faq">Questions fréquentes</a>
              <span>Thème sombre et clair</span>
              <span>Interface responsive</span>
              <a href="mailto:hello@kandid.app" className="footer-mail">
                <Mail size={13} />
                hello@kandid.app
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Kandid · Cotonou, Bénin</span>
            <span>Projet de démonstration · aucune donnée envoyée</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
