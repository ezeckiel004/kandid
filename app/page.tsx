import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const RIBBON = [
  "Emplois",
  "Bourses",
  "Programmes d’IA",
  "Stages",
  "Alternance",
  "Fellowships",
];

const SERVICES = [
  {
    icon: Layers,
    color: "lime",
    title: "Suivi centralisé",
    text: "Emplois, bourses et programmes dans une seule liste, filtrable par statut, type ou date limite.",
  },
  {
    icon: BellRing,
    color: "amber",
    title: "Relances au bon moment",
    text: "Chaque dossier a sa prochaine relance. Le tableau de bord montre ce qui arrive cette semaine.",
  },
  {
    icon: Sparkles,
    color: "mint",
    title: "Assistant de rédaction",
    text: "Une lettre de motivation, une analyse d’offre ou une simulation d’entretien en quelques secondes.",
  },
  {
    icon: BarChart3,
    color: "khaki",
    title: "Statistiques claires",
    text: "Taux de réponse et évolution des envois sur six mois, sans aucun tableur.",
  },
];

const CASES = [
  {
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Bureau moderne et lumineux",
    tag: "Emploi",
    title: "Postes à distance et stages",
    text: "Gardez le contact, le lieu, le salaire et la prochaine relance au même endroit.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Diplômés qui lancent leurs chapeaux en l’air",
    tag: "Bourse",
    title: "Bourses en Suisse et en Suède",
    text: "Suivez les pièces à fournir et la date limite sans rien manquer.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop&h=800",
    alt: "Carte électronique en gros plan",
    tag: "Programme",
    title: "Programmes et fellowships IA",
    text: "Comparez les échéances et préparez votre dossier avant de rédiger.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Ajoutez la candidature",
    text: "Titre, organisme, date limite. Tout est enregistré dans votre navigateur, sans compte à créer sur un serveur.",
  },
  {
    num: "02",
    title: "Suivez l’avancement",
    text: "Déplacez chaque dossier dans le kanban, de « à préparer » à « réponse ». Les relances suivent toutes seules.",
  },
  {
    num: "03",
    title: "Préparez avec l’assistant",
    text: "Demandez une lettre, une analyse ou une simulation d’entretien, puis copiez la base et adaptez-la.",
  },
];

const AI_POINTS = [
  "Lettre de motivation adaptée à l’offre",
  "Analyse des points forts et des manques",
  "Questions d’entretien et réponses types",
  "Message de relance après deux semaines",
];

const FAQ = [
  {
    q: "Où sont stockées mes données ?",
    a: "Dans le stockage local de votre navigateur (localStorage). Rien n’est envoyé à un serveur et rien n’est partagé.",
  },
  {
    q: "L’assistant IA utilise-t-il une vraie IA ?",
    a: "Non. Cette démonstration reproduit des réponses par règles. Aucune clé API n’est nécessaire.",
  },
  {
    q: "Puis-je utiliser Kandid sur mon téléphone ?",
    a: "Oui. L’interface s’adapte aux écrans dès 390 px de large.",
  },
  {
    q: "Comment retrouver la démonstration ?",
    a: "À la première ouverture, 14 candidatures d’exemple sont chargées. La page Paramètres permet de revenir à cette démo à tout moment.",
  },
];

export default function HomePage() {
  return (
    <div className="landing">
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <Link href="/" className="lp-brand">
            Kandid<span>.</span>
          </Link>
          <nav className="lp-links" aria-label="Navigation du site">
            <a href="#benefices" className="active">
              Bénéfices
            </a>
            <a href="#types">Types</a>
            <a href="#etapes">Étapes</a>
            <a href="#assistant">Assistant</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="lp-nav-actions">
            <Link href="/connexion" className="lp-plain">
              Connexion
            </Link>
            <Link href="/inscription" className="lp-pill blue">
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero" id="accueil">
          <div className="lp-container">
            <div className="lp-hero-top">
              <h1>
                Vos candidatures,
                <br />
                <span className="lp-under">suivies jusqu’au bout.</span>
              </h1>
              <div className="lp-hero-side">
                <p>
                  Emplois, bourses et programmes d’IA : Kandid garde chaque dossier en ordre, avec
                  ses relances, ses statistiques et un assistant pour vos lettres.
                </p>
                <a href="#benefices" className="lp-arrow-btn" aria-label="Voir les bénéfices">
                  <ArrowRight size={22} />
                </a>
              </div>
            </div>

            <div className="lp-hero-grid">
              <div className="lp-photo">
                <Image
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80&auto=format&fit=crop&h=900"
                  alt="Équipe de jeunes professionnels au travail"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>

              <div className="lp-hero-stack">
                <div className="lp-mint-card">
                  <div className="lp-mint-head">
                    <div>
                      <b>14 dossiers</b>
                      <small>suivis dans la démo</small>
                    </div>
                    <div className="lp-avatars" aria-hidden="true">
                      <span>KA</span>
                      <span>MB</span>
                      <span>SD</span>
                    </div>
                  </div>
                  <p>
                    Chaque candidature a son statut, sa date limite et sa prochaine relance.
                  </p>
                </div>

                <div className="lp-violet-card">
                  <h3>Assistant intégré</h3>
                  <p>Lettres, analyses d’offres et entretiens, prêts en quelques secondes.</p>
                  <div className="lp-violet-foot">
                    <Link href="/dashboard/assistant" className="lp-pill outline">
                      Essayer
                    </Link>
                    <span className="lp-circle" aria-hidden="true">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>
                </div>
              </div>

              <div className="lp-photo lp-photo-end">
                <Image
                  src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80&auto=format&fit=crop&h=900"
                  alt="Deux personnes qui travaillent sur un ordinateur portable"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 38vw"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="lp-ribbons" aria-hidden="true">
          <div className="lp-ribbon r1">
            <div className="lp-ribbon-track">
              {[...RIBBON, ...RIBBON].map((item, index) => (
                <span key={`r1-${index}`}>
                  {item}
                  <em>✦</em>
                </span>
              ))}
            </div>
          </div>
          <div className="lp-ribbon r2">
            <div className="lp-ribbon-track reverse">
              {[...RIBBON, ...RIBBON].map((item, index) => (
                <span key={`r2-${index}`}>
                  {item}
                  <em>✦</em>
                </span>
              ))}
            </div>
          </div>
        </div>

        <section className="lp-stats">
          <div className="lp-container">
            <Reveal>
              <div className="lp-stats-grid">
                <div className="lp-stat">
                  <b>14</b>
                  <span>dossiers de démonstration</span>
                </div>
                <div className="lp-stat">
                  <b>6</b>
                  <span>statuts de suivi</span>
                </div>
                <div className="lp-stat">
                  <b>6 mois</b>
                  <span>d’historique visuel</span>
                </div>
                <div className="lp-stat">
                  <b>100 %</b>
                  <span>local, aucun serveur</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-section" id="benefices">
          <div className="lp-container">
            <Reveal>
              <div className="lp-blue-panel">
                <div>
                  <h2>
                    Ce que Kandid
                    <br />
                    fait pour vous.
                  </h2>
                  <p className="lp-panel-lead">
                    Quatre outils simples pour suivre chaque dossier sérieusement, sans y passer vos
                    soirées.
                  </p>
                </div>

                <div className="lp-services">
                  {SERVICES.map((service) => {
                    const Icon = service.icon;
                    return (
                      <div key={service.title} className="lp-service">
                        <span className={`lp-service-icon ${service.color}`}>
                          <Icon size={19} strokeWidth={2} />
                        </span>
                        <h3>{service.title}</h3>
                        <p>{service.text}</p>
                        <Link href="/connexion">En savoir plus</Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-section" id="types">
          <div className="lp-container">
            <Reveal>
              <div className="lp-head">
                <h2>
                  Découvrez Kandid
                  <br />
                  <span className="lp-under">en action.</span>
                </h2>
                <p>
                  Trois types de candidatures, une seule méthode de suivi. Cliquez pour explorer la
                  démonstration.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="lp-cases">
                {CASES.map((item) => (
                  <Link key={item.title} href="/connexion" className="lp-case">
                    <div className="lp-case-img">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="lp-case-body">
                      <span className="lp-case-tag">{item.tag}</span>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                      <span className="lp-case-link">
                        Voir un exemple
                        <ArrowRight size={15} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-section" id="etapes">
          <div className="lp-container">
            <Reveal>
              <div className="lp-head">
                <h2>
                  De l’offre repérée
                  <br />
                  <span className="lp-under">à la réponse.</span>
                </h2>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="lp-steps">
                {STEPS.map((step) => (
                  <div key={step.num} className="lp-step">
                    <span className="lp-step-num">{step.num}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-quote">
          <div className="lp-container">
            <Reveal>
              <div className="lp-quote-grid">
                <div>
                  <h2>
                    « Je ne cherche plus
                    <br />
                    où j’en suis. »
                  </h2>
                  <p className="lp-quote-by">
                    <span className="lp-quote-av">KA</span>
                    Scénario de démonstration · étudiant en informatique, Cotonou
                  </p>
                </div>
                <blockquote>
                  Avant, mes candidatures étaient dans un tableur, mes relances dans ma tête et mes
                  lettres dans cinq fichiers. Kandid m’a tout remis au même endroit.
                </blockquote>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-section" id="assistant">
          <div className="lp-container">
            <Reveal>
              <div className="lp-ai">
                <div>
                  <div className="lp-head" style={{ marginBottom: 0 }}>
                    <h2>
                      Un coup de main
                      <br />
                      <span className="lp-under">pour chaque message.</span>
                    </h2>
                    <p>
                      Décrivez l’offre ou choisissez une action. L’assistant prépare une base que
                      vous pouvez copier et adapter.
                    </p>
                  </div>
                  <ul className="lp-ai-list">
                    {AI_POINTS.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                <div className="lp-chat">
                  <div className="lp-chat-head">
                    <i />
                    Assistant Kandid
                  </div>
                  <div className="lp-bubble me">
                    <small>Vous</small>
                    Rédige une lettre courte pour un poste de développeur frontend à distance.
                  </div>
                  <div className="lp-bubble bot">
                    <small>Kandid</small>
                    Madame, Monsieur, votre offre de développeur frontend à distance correspond à
                    mon expérience en React et TypeScript. J’ai livré plusieurs interfaces
                    accessibles et je travaille facilement avec une équipe répartie. Je serais ravi
                    d’échanger sur votre projet.
                  </div>
                  <div className="lp-bubble me">
                    <small>Vous</small>
                    Quelles questions préparer pour l’entretien ?
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-section" id="faq">
          <div className="lp-container">
            <Reveal>
              <div className="lp-head">
                <h2>
                  Questions
                  <br />
                  <span className="lp-under">fréquentes.</span>
                </h2>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="lp-faq">
                {FAQ.map((item) => (
                  <details key={item.q}>
                    <summary>
                      {item.q}
                      <span className="plus" aria-hidden="true">
                        <Plus size={15} />
                      </span>
                    </summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="lp-cta">
          <div className="lp-container">
            <Reveal>
              <div className="lp-cta-inner">
                <div>
                  <h2>Prêt à suivre votre prochaine candidature ?</h2>
                  <p>
                    Ouvrez la démonstration : 14 dossiers déjà remplis, en français, en thème sombre
                    ou clair.
                  </p>
                </div>
                <div className="lp-cta-actions">
                  <Link href="/connexion" className="lp-pill dark">
                    Voir le tableau de bord
                    <ArrowRight size={15} />
                  </Link>
                  <Link href="/inscription" className="lp-pill ghost-dark">
                    Créer un compte
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div className="lp-footer-brand">
              <span className="lp-brand">Kandid.</span>
              <p>
                Kandid réunit vos candidatures d’emploi, de bourse et de programme dans un seul
                espace, avec un assistant pour vos lettres et vos entretiens.
              </p>
              <span className="lp-footer-badge">
                <ShieldCheck size={13} />
                Données stockées dans votre navigateur
              </span>
            </div>

            <div className="lp-footer-col">
              <h4>Produit</h4>
              <a href="#benefices">Bénéfices</a>
              <a href="#types">Types de candidatures</a>
              <a href="#etapes">Comment ça marche</a>
              <a href="#assistant">Assistant</a>
            </div>

            <div className="lp-footer-col">
              <h4>Compte</h4>
              <Link href="/connexion">Se connecter</Link>
              <Link href="/inscription">Créer un compte</Link>
              <Link href="/dashboard">Tableau de bord</Link>
              <Link href="/dashboard/parametres">Paramètres</Link>
            </div>

            <div className="lp-footer-col">
              <h4>Plus</h4>
              <a href="#faq">Questions fréquentes</a>
              <span>Cotonou, Bénin</span>
              <a href="mailto:hello@kandid.app">hello@kandid.app</a>
            </div>
          </div>

          <div className="lp-footer-bottom">
            <span>© 2026 Kandid</span>
            <span>Projet de démonstration · aucune donnée envoyée</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
