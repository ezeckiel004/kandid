import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  Check,
  GraduationCap,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { LandingMotion } from "@/components/LandingMotion";
import { ThemeToggle } from "@/components/ThemeToggle";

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

function Spark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.8 6.6 4.6 10.4 12 12-7.4 1.6-11.2 5.4-12 12-.8-6.6-4.6-10.4-12-12C7.4 10.4 11.2 6.6 12 0Z" />
    </svg>
  );
}

const SERVICES = [
  {
    title: "Suivi centralisé",
    text: "Emplois, bourses et programmes dans une seule liste, filtrable par statut, type ou date limite.",
    dark: false,
    art: "board",
  },
  {
    title: "Relances au bon moment",
    text: "Chaque dossier a sa prochaine relance. Le tableau de bord montre ce qui arrive cette semaine.",
    dark: true,
    art: "remind",
  },
  {
    title: "Assistant de rédaction",
    text: "Une lettre de motivation, une analyse d’offre ou une simulation d’entretien en quelques secondes.",
    dark: false,
    art: "chat",
  },
] as const;

const TYPES = [
  {
    tone: "job",
    tag: "Emploi",
    title: "Postes, stages et alternance",
    text: "À distance ou sur place. Chaque offre garde son contact, son salaire et sa prochaine relance.",
    icon: Briefcase,
    pills: ["CDI · Stage", "À distance"],
  },
  {
    tone: "grant",
    tag: "Bourse",
    title: "Bourses en Suisse et en Suède",
    text: "Suivez les pièces à fournir et la date limite sans rien manquer.",
    icon: GraduationCap,
    pills: ["Suisse · Suède", "Deadline suivie"],
  },
  {
    tone: "ai",
    tag: "Programme",
    title: "Programmes et fellowships IA",
    text: "Comparez les échéances et préparez votre dossier avant de rédiger.",
    icon: Sparkles,
    pills: ["Fellowship", "Programme IA"],
  },
];

const STEPS = [
  {
    num: "01",
    title: "Ajoutez la candidature",
    text: "Titre, organisme, date limite. Tout est enregistré dans votre navigateur, sans serveur.",
  },
  {
    num: "02",
    title: "Suivez l’avancement",
    text: "Déplacez chaque dossier dans le kanban, de « à préparer » à « réponse ». Les relances suivent seules.",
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
    q: "Où sont stockées mes données\u00a0?",
    a: "Dans le stockage local de votre navigateur (localStorage). Rien n’est envoyé à un serveur et rien n’est partagé.",
  },
  {
    q: "L’assistant IA utilise-t-il une vraie IA\u00a0?",
    a: "Non. Cette démonstration reproduit des réponses par règles. Aucune clé API n’est nécessaire.",
  },
  {
    q: "Puis-je utiliser Kandid sur mon téléphone\u00a0?",
    a: "Oui. L’interface s’adapte aux écrans dès 390 px de large.",
  },
  {
    q: "Comment retrouver la démonstration\u00a0?",
    a: "À la première ouverture, 14 candidatures d’exemple sont chargées. La page Paramètres permet de revenir à cette démo à tout moment.",
  },
];

export default function HomePage() {
  return (
    <div className="kl">
      <LandingMotion />
      <div className="kl-sheet">
        <div className="kl-decor" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="kl-inner">
          <header className="kl-head">
            <nav className="kl-nav" aria-label="Navigation du site">
              <a href="#benefices">Bénéfices</a>
              <a href="#types">Types</a>
              <a href="#etapes">Étapes</a>
            </nav>
            <Link href="/" className="kl-logo" aria-label="Kandid, accueil">
              <Mark />
              <span className="kl-word">
                Kandid<i>.</i>
              </span>
            </Link>
            <div className="kl-head-right">
              <Link href="/connexion" className="kl-plain">
                Connexion
              </Link>
              <ThemeToggle />
              <Link href="/inscription" className="kl-pill-outline">
                Créer un compte
                <span className="dot">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </div>
          </header>

          <main>
            {/* 1. Héros */}
            <section className="kl-hero" id="accueil">
              <Mark className="kl-hero-mark" />
              <h1>
                Suivez chaque
                <br />
                candidature{" "}
                <a href="#benefices" className="kl-arrowpill" aria-label="Voir les bénéfices">
                  <ArrowRight />
                </a>{" "}
                jusqu’à
                <br />
                la réponse.
              </h1>
              <p className="kl-hero-sub">
                Emplois, bourses et programmes d’IA réunis dans un seul tableau de bord. Relances,
                statistiques et assistant de rédaction inclus.
              </p>

              <div className="kl-hero-meta">
                <div className="kl-hero-note">
                  Avec plus de
                  <strong>14 dossiers suivis</strong>
                  <strong>6 statuts clairs</strong>
                </div>
                <div className="kl-stars" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Mark key={i} />
                  ))}
                </div>
                <Link href="/connexion" className="kl-join">
                  Essayer
                  <span className="dot">
                    <ArrowUpRight size={15} />
                  </span>
                </Link>
              </div>

              <div className="kl-cards" aria-hidden="true">
                <div className="kl-card a">
                  <Mark className="kl-card-mark" />
                  <div className="kl-ui kl-ui-stat">
                    <span className="kl-ui-kicker">Dossiers suivis</span>
                    <b className="kl-ui-big">14</b>
                    <span className="kl-ui-sub">6 emplois · 5 bourses</span>
                    <div className="kl-ui-bars">
                      <i style={{ height: "42%" }} />
                      <i style={{ height: "64%" }} />
                      <i style={{ height: "52%" }} />
                      <i style={{ height: "90%" }} />
                    </div>
                  </div>
                  <span className="kl-chip kl-chip-ok">À jour</span>
                </div>

                <div className="kl-card b">
                  <Spark className="kl-card-spark" />
                  <span className="kl-chip kl-chip-ai">Assistant IA</span>
                  <div className="kl-ui kl-letter">
                    <span className="kl-ui-kicker">Lettre de motivation</span>
                    <div className="kl-lines">
                      <i style={{ width: "94%" }} />
                      <i style={{ width: "82%" }} />
                      <i className="royal" style={{ width: "66%" }} />
                      <i style={{ width: "88%" }} />
                      <i className="lime" style={{ width: "48%" }} />
                    </div>
                    <div className="kl-letter-foot">
                      <span className="kl-sig">Kandid.</span>
                      <span className="kl-letter-check">
                        <Check />
                      </span>
                    </div>
                  </div>
                  <span className="kl-send">
                    <Send />
                  </span>
                  <span className="kl-chip kl-chip-done">Prête à envoyer</span>
                </div>

                <div className="kl-card c">
                  <span className="kl-chip kl-chip-next">Entretien prévu</span>
                  <div className="kl-ui kl-cal">
                    <span className="kl-ui-kicker">Décembre 2026</span>
                    <div className="kl-days">
                      {[
                        ["L", "14"],
                        ["M", "15"],
                        ["M", "16"],
                        ["J", "17"],
                        ["V", "18"],
                      ].map(([day, date], i) => (
                        <span key={date} className={i === 4 ? "on" : undefined}>
                          <small>{day}</small>
                          <b>{date}</b>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="kl-mini">
                    <i />
                    42 % de réponses
                  </div>
                  <div className="kl-remind">
                    <span className="kl-remind-ico">
                      <Bell />
                    </span>
                    <span>
                      <b>Relance · J+14</b>
                      <small>Startup Exemple · React Native</small>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Bénéfices */}
            <section className="kl-section" id="benefices">
              <div className="kl-panel">
                <div className="kl-panel-head">
                  <h2 className="kl-h2">Ce que Kandid fait</h2>
                  <p className="kl-lead">
                    Trois outils simples pour suivre chaque dossier sérieusement, sans y passer vos
                    soirées.
                  </p>
                </div>

                <div className="kl-svc-grid">
                  {SERVICES.map((service) => (
                    <article
                      key={service.title}
                      className={`kl-svc${service.dark ? " dark" : ""}`}
                    >
                      <div className="kl-svc-top">
                        <h3>{service.title}</h3>
                        <span className="kl-svc-go" aria-hidden="true">
                          <ArrowUpRight size={17} />
                        </span>
                      </div>
                      <div className="kl-svc-rule" />
                      <p>{service.text}</p>

                      {service.art === "board" && (
                        <div className="kl-svc-art" aria-hidden="true">
                          <div className="kl-board">
                            <div className="kl-col">
                              <b />
                              <i />
                              <i />
                              <i />
                            </div>
                            <div className="kl-col">
                              <b />
                              <i className="royal" />
                              <i className="lime" />
                            </div>
                            <div className="kl-col">
                              <b />
                              <i />
                              <i className="navy" />
                            </div>
                          </div>
                        </div>
                      )}

                      {service.art === "remind" && (
                        <div className="kl-svc-art" aria-hidden="true">
                          <div className="kl-rem">
                            <div className="kl-rem-row">
                              <span className="kl-rem-date">18</span>
                              <span className="kl-rem-bar" />
                              <span className="kl-rem-tag">Relance</span>
                            </div>
                            <div className="kl-rem-row">
                              <span className="kl-rem-date royal">20</span>
                              <span className="kl-rem-bar" />
                              <span className="kl-rem-tag ghost">Entretien</span>
                            </div>
                            <div className="kl-rem-row">
                              <span className="kl-rem-date white">22</span>
                              <span className="kl-rem-bar" />
                              <span className="kl-rem-tag ghost">Réponse</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {service.art === "chat" && (
                        <div className="kl-svc-art" aria-hidden="true">
                          <div className="kl-chat-mini">
                            <span className="kl-bub">
                              <i style={{ width: "58%" }} />
                            </span>
                            <span className="kl-bub me">
                              <i style={{ width: "44%" }} />
                            </span>
                            <span className="kl-bub">
                              <i className="royal" style={{ width: "30%" }} />
                              <i className="lime" style={{ width: "22%" }} />
                            </span>
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>

                <div className="kl-quote">
                  <Spark className="kl-spark l" />
                  <Spark className="kl-spark r" />
                  <p>
                    Gardez <span className="kl-pillword">le cap</span> jusqu’à trouver{" "}
                    <span className="kl-pillword">votre place.</span>
                  </p>
                  <span className="kl-quote-by">
                    Kandid — le suivi de candidatures, en toute clarté
                  </span>
                </div>
              </div>
            </section>

            {/* 3. Types de dossiers */}
            <section className="kl-section" id="types">
              <div className="kl-sec-head">
                <h2 className="kl-h2">Trois types de dossiers</h2>
                <p className="kl-lead">
                  Une seule méthode de suivi pour vos emplois, vos bourses et vos programmes d’IA.
                </p>
              </div>

              <div className="kl-type-grid">
                {TYPES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.title} href="/connexion" className="kl-type">
                      <div className={`kl-type-art ${item.tone}`} aria-hidden="true">
                        {item.pills.map((pill, i) => (
                          <span key={pill} className={`kl-art-pill p${i + 1}`}>
                            {pill}
                          </span>
                        ))}
                        <span className="kl-type-ico">
                          <Icon size={32} strokeWidth={1.8} />
                        </span>
                      </div>
                      <div className="kl-type-body">
                        <span className="kl-type-tag">{item.tag}</span>
                        <h3>{item.title}</h3>
                        <p>{item.text}</p>
                        <span className="kl-type-link">
                          Explorer
                          <span className="dot">
                            <ArrowUpRight size={13} />
                          </span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* 4. Étapes + assistant */}
            <section className="kl-section" id="etapes">
              <div className="kl-sec-head">
                <h2 className="kl-h2">De l’offre repérée à la réponse.</h2>
                <p className="kl-lead">
                  Trois étapes, aucun tableur. Tout reste dans votre navigateur.
                </p>
              </div>

              <div className="kl-steps">
                {STEPS.map((step) => (
                  <article key={step.num} className="kl-step">
                    <span className="kl-step-num">
                      {step.num}
                      <i aria-hidden="true" />
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </article>
                ))}
              </div>

              <div className="kl-ai" id="assistant">
                <div>
                  <span className="kl-eyebrow">Assistant IA</span>
                  <h2 className="kl-h2">Un coup de main pour chaque message.</h2>
                  <p className="kl-ai-lead">
                    Décrivez l’offre ou choisissez une action. L’assistant prépare une base que
                    vous pouvez copier et adapter.
                  </p>
                  <ul className="kl-ai-list">
                    {AI_POINTS.map((point) => (
                      <li key={point}>
                        <i aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </i>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link href="/connexion" className="kl-btn-lime">
                    Essayer l’assistant
                    <ArrowUpRight size={16} />
                  </Link>
                </div>

                <div className="kl-chat" aria-label="Exemple de conversation avec l’assistant">
                  <div className="kl-chat-head">
                    <i />
                    Assistant Kandid
                  </div>
                  <div className="kl-msg me">
                    <small>Vous</small>
                    Rédige une lettre courte pour un poste de développeur frontend à distance.
                  </div>
                  <div className="kl-msg bot">
                    <small>Kandid</small>
                    Madame, Monsieur, votre offre de développeur frontend à distance correspond à
                    mon expérience en React et TypeScript. J’ai livré plusieurs interfaces
                    accessibles et je travaille facilement avec une équipe répartie.
                  </div>
                  <div className="kl-msg me">
                    <small>Vous</small>
                    Quelles questions préparer pour l’entretien&nbsp;?
                  </div>
                </div>
              </div>
            </section>

            {/* 5. FAQ + appel à l’action */}
            <section className="kl-section" id="faq">
              <div className="kl-sec-head kl-sec-head-center">
                <h2 className="kl-h2">Questions fréquentes.</h2>
                <p className="kl-lead">
                  Tout ce qu’il faut savoir avant de suivre votre première candidature.
                </p>
              </div>

              <div className="kl-faq">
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

              <div className="kl-cta" id="cta">
                <div>
                  <h2 className="kl-h2">Prêt à suivre votre prochaine candidature&nbsp;?</h2>
                  <p>
                    Ouvrez la démonstration : 14 dossiers déjà remplis, en français, sur ordinateur
                    comme sur téléphone.
                  </p>
                </div>
                <div className="kl-cta-actions">
                  <Link href="/connexion" className="kl-btn-lime">
                    Voir le tableau de bord
                    <ArrowRight size={16} />
                  </Link>
                  <Link href="/inscription" className="kl-btn-outline-light">
                    Créer un compte
                  </Link>
                </div>
              </div>
            </section>
          </main>

          <footer className="kl-foot">
            <span>© 2026 Kandid</span>
            <nav className="kl-foot-links" aria-label="Liens de pied de page">
              <a href="#benefices">Bénéfices</a>
              <a href="#types">Types</a>
              <a href="#etapes">Étapes</a>
              <a href="#assistant">Assistant</a>
              <a href="#faq">FAQ</a>
            </nav>
            <span>En ligne · 2026</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
