import type { Application, ApplicationType } from "./types";

type Context = {
  profileName: string;
  targetRole: string;
  applications: Application[];
};

type AiReply = { content: string; suggestions: string[] };

function detectOrganisation(text: string, applications: Application[]): string | null {
  const lower = text.toLowerCase();
  const found = applications.find((app) => lower.includes(app.organisation.toLowerCase()));
  return found ? found.organisation : null;
}

function detectType(text: string, applications: Application[]): ApplicationType | null {
  const lower = text.toLowerCase();
  if (/(bourse|scholarship|funding)/.test(lower)) return "bourse";
  if (/(programme|fellowship|cohort)/.test(lower)) return "programme";
  if (/(emploi|job|poste|stage)/.test(lower)) return "emploi";
  const org = detectOrganisation(text, applications);
  if (org) {
    const app = applications.find((a) => a.organisation === org);
    return app?.type ?? null;
  }
  return null;
}

function letterReply(organisation: string, role: string, type: ApplicationType | null): string {
  const opening =
    type === "bourse"
      ? "Votre parcours académique et votre projet de recherche"
      : type === "programme"
        ? "Votre motivation à rejoindre la cohorte"
        : "Votre expérience et votre motivation pour le poste";

  const motivation =
    type === "bourse"
      ? "Je souhaite mettre mes compétences au service d'un projet de recherche ambitieux, et cette bourse représenterait un tremplin déterminant pour la suite de mon parcours."
      : type === "programme"
        ? "Je suis convaincu que ce programme accélérera ma progression et me permettra de contribuer activement à la communauté."
        : "Je suis convaincu que mon profil correspond aux besoins de votre équipe et que je pourrai apporter une contribution concrète dès les premières semaines.";

  return `Voici une base de lettre de motivation pour **${organisation}** — ${role}. Adaptez les deux passages entre crochets avec vos exemples.

${opening}

Développeur Full Stack & Mobile basé à Cotonou, je conçois depuis trois ans des applications web et mobiles en TypeScript, React, Next.js et Node.js. ${motivation}

[Un exemple concret : le produit que vous avez livré, la stack utilisée, le résultat mesuré.]

Ce que j'apporte à ${organisation} :
• Une maîtrise de bout en bout : interface, API, base de données et mise en production.
• Une habitude du travail à distance, avec des équipes réparties sur plusieurs fuseaux.
• Une attention constante à la performance et à l'accessibilité, y compris sur mobile à faible bande passante.

Je serais heureux d'échanger avec vous pour vous montrer comment je travaille.

Cordialement,
Kantchi Ezéckiel
kantchiezeckiel@gmail.com · Cotonou, Bénin`;
}

function interviewReply(organisation: string): string {
  return `Préparons l'entretien avec **${organisation}** en quatre blocs. Comptez 45 minutes de préparation.

**1. Votre présentation (2 minutes)**
« Je suis développeur Full Stack et Mobile à Cotonou. Je construis des applications React et React Native, avec des API Node.js. Mon dernier projet a réduit le temps de chargement de 40 %. »

**2. Trois questions techniques probables**
• Comment structurez-vous une application Next.js avec plusieurs rôles ?
• Différence entre rendu serveur et rendu client — quand choisir l'un ou l'autre ?
• Comment garantissez-vous la performance d'une liste de 10 000 éléments ?

**3. Questions à poser**
• Comment l'équipe organise-t-elle les revues de code à distance ?
• Quel est le plus gros risque technique du trimestre en cours ?
• Comment mesurez-vous le succès d'un développeur dans les six premiers mois ?

**4. Logistique**
Testez votre connexion 15 minutes avant. Préparez un exemple de code à montrer à l'écran. Prévoyez une question sur les prochaines étapes et le délai de réponse.`;
}

function analysisReply(application: Application, text: string): string {
  const lower = text.toLowerCase();
  const hasStack = /(react|typescript|next|node|mobile|full.?stack)/.test(lower);
  const strengths = [
    hasStack ? "Stack technique alignée (React, TypeScript, Next.js)" : null,
    "Expérience full stack sur des produits livrés en production",
    "Habitude du travail à distance et des équipes distribuées",
    "Attention à la performance et à l'accessibilité mobile",
  ].filter(Boolean) as string[];
  const gaps = [
    "Expérience dans le secteur cible à confirmer",
    "Résultats chiffrés à mettre en avant dans le CV",
    "Lettre à personnaliser avec un exemple concret",
  ];
  const angle =
    application.type === "bourse"
      ? "mettre en avant votre projet de recherche et votre trajectoire académique"
      : application.type === "programme"
        ? "montrer votre envie d'apprendre et votre capacité à contribuer à une cohorte"
        : "prouver que vous résolvez des problèmes concrets et mesurables";

  return `**Analyse de l'offre — ${application.organisation}** · ${application.role}

Correspondance estimée avec votre profil : **${hasStack ? "élevée" : "à confirmer"}**.

Points forts détectés :
${strengths.length > 0 ? strengths.map((line) => `• ${line}`).join("\n") : "• Aucun point fort détecté pour l'instant."}

Points à renforcer :
${gaps.length > 0 ? gaps.map((line) => `• ${line}`).join("\n") : "• Rien de bloquant. Travaillez la personnalisation."}

Angle à privilégier : ${angle}

Prochaine étape : adaptez votre CV pour placer en premier les compétences de l'offre, puis envoyez votre dossier avant le ${application.deadline ?? "délai indiqué"}.`;
}

function generalReply(context: Context): string {
  const active = context.applications.filter(
    (app) => app.status === "envoyee" || app.status === "relancee" || app.status === "entretien",
  ).length;
  const soon = context.applications
    .filter((app) => app.nextFollowUp !== null)
    .sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""))
    .slice(0, 3);

  return `Bonjour ${context.profileName.split(" ")[0] ?? context.profileName}. Je peux vous aider sur trois sujets : rédiger une lettre de motivation, préparer un entretien, ou analyser une offre.

Votre situation actuelle : **${active} candidatures actives** sur ${context.applications.length} au total.

Vos prochaines relances :
${soon.length > 0 ? soon.map((app) => `• ${app.organisation} — ${app.nextFollowUp ?? ""}`).join("\n") : "• Aucune relance planifiée."}

Dites-moi l'entreprise ou la bourse concernée, et ce que vous voulez préparer.`;
}

export function generateReply(text: string, context: Context): AiReply {
  const lower = text.toLowerCase();
  const organisation = detectOrganisation(text, context.applications);
  const type = detectType(text, context.applications);
  const found = context.applications.find((app) => app.organisation === organisation);

  if (/(lettre|motivation|courriel|email|rédig|redig)/.test(lower)) {
    return {
      content: letterReply(
        organisation ?? "l'organisation visée",
        found?.role ?? context.targetRole,
        type,
      ),
      suggestions: [
        "Rends la lettre plus courte",
        "Adapte au ton startup",
        "Version en anglais",
      ],
    };
  }

  if (/(entretien|interview|prépare|prepare)/.test(lower)) {
    return {
      content: interviewReply(organisation ?? "l'organisation visée"),
      suggestions: [
        "Questions techniques pour React",
        "Comment négocier le salaire",
        "Simulation d'entretien",
      ],
    };
  }

  if (organisation && found) {
    return {
      content: analysisReply(found, text),
      suggestions: [
        `Rédige une lettre pour ${found.organisation}`,
        "Quelle est ma prochaine relance ?",
        "Aide-moi à prioriser cette semaine",
      ],
    };
  }

  if (organisation && !found) {
    return {
      content: `Je n'ai pas trouvé cette organisation dans votre suivi. Copiez le texte de l'offre (missions, compétences, profil recherché) et je vous donne une analyse, ou choisissez une candidature existante :
${context.applications
  .slice(0, 5)
  .map((app) => `• ${app.organisation} — ${app.role}`)
  .join("\n")}`,
      suggestions: [
        "Analyse l'offre de Vibecro",
        "Analyse la bourse EPFL",
        "Aide-moi à prioriser cette semaine",
      ],
    };
  }

  if (/(relance|priorit|semaine|organis|planifi)/.test(lower)) {
    const urgent = context.applications
      .filter((app) => app.nextFollowUp !== null || app.deadline !== null)
      .sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""))
      .slice(0, 5);
    return {
      content: `Voici un ordre de priorité pour cette semaine :

${urgent
  .map(
    (app, index) =>
      `${index + 1}. **${app.organisation}** — ${app.role}\n   Relance : ${app.nextFollowUp ?? "non planifiée"} · Échéance : ${app.deadline ?? "aucune"}`,
  )
  .join("\n")}

Conseil : traitez d'abord les dossiers de bourse, car les pièces justificatives prennent du temps. Gardez une heure fixe le matin pour les relances.`,
      suggestions: [
        "Rédige une lettre pour Vibecro",
        "Prépare l'entretien EPFL",
        "Quelle est ma prochaine relance ?",
      ],
    };
  }

  return {
    content: `Je ne suis pas sûr de comprendre. Essayez l'une de ces questions :`,
    suggestions: [
      "Rédige une lettre pour Vibecro",
      "Prépare l'entretien EPFL",
      "Analyse l'offre de l'EPFL",
      "Quelle est ma prochaine relance ?",
    ],
  };
}
