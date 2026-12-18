import type { Application, ApplicationType } from "./types";

export interface AiReply {
  content: string;
  suggestions: string[];
}

interface Context {
  applications: Application[];
  profileName: string;
  targetRole: string;
}

function detectOrganisation(text: string, applications: Application[]): string | null {
  const lower = text.toLowerCase();
  const match = applications.find((app) => lower.includes(app.organisation.toLowerCase()));
  return match ? match.organisation : null;
}

function detectType(text: string, applications: Application[]): ApplicationType {
  const org = detectOrganisation(text, applications);
  if (org) {
    const found = applications.find((app) => app.organisation === org);
    if (found) return found.type;
  }
  const lower = text.toLowerCase();
  if (/(bourse|scholarship|fellowship|master|universit)/.test(lower)) return "bourse";
  if (/(programme|program|recherche|évaluation|evaluation)/.test(lower)) return "programme";
  return "emploi";
}

function letterReply(
  organisation: string,
  role: string,
  type: ApplicationType,
  context: Context,
): string {
  const opening =
    type === "bourse"
      ? "Madame, Monsieur,"
      : type === "programme"
        ? "Bonjour à l'équipe de sélection,"
        : "Bonjour,";

  const motivation =
    type === "bourse"
      ? "Votre programme correspond exactement à la direction que je veux donner à ma carrière : appliquer l'intelligence artificielle à des problèmes concrets."
      : type === "programme"
        ? "Votre programme me permettrait de confronter ma pratique du développement à des méthodes d'évaluation rigoureuses."
        : "Votre équipe construit des produits qui touchent de vrais utilisateurs, et c'est précisément ce qui me motive : livrer du code utile, lisible et rapide.";

  const signature = context.profileName.trim() ? `\n${context.profileName.trim()}` : "";
  const roleText = context.targetRole.trim() || "Candidat";

  return `Voici une base de lettre de motivation pour **${organisation}** — ${role}. Adaptez les deux passages entre crochets avec vos exemples.

${opening}

${roleText}, je conçois des applications web et mobiles en TypeScript, React, Next.js et Node.js. ${motivation}

[Un exemple concret : le produit que vous avez livré, la stack utilisée, le résultat mesuré.]

Ce que j'apporte à ${organisation} :
• Une maîtrise de bout en bout : interface, API, base de données et mise en production.
• Une habitude du travail à distance, avec des équipes réparties sur plusieurs fuseaux.
• Une attention constante à la performance et à l'accessibilité, y compris sur mobile à faible bande passante.

Je serais heureux d'échanger avec vous pour vous montrer comment je travaille.

Cordialement,${signature}`;
}

function interviewReply(organisation: string, context: Context): string {
  const presentation = context.profileName.trim() || "candidat";
  return `Préparons l'entretien avec **${organisation}** en quatre blocs. Comptez 45 minutes de préparation.

**1. Votre présentation (2 minutes)**
« Je suis ${presentation}. Je construis des applications React et React Native, avec des API Node.js. Mon dernier projet a réduit le temps de chargement de 40 %. »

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
  const hasStack = /(react|next|node|typescript|flutter|python)/i.test(text);
  const hasNumbers = /\d/.test(text);
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  const strengths: string[] = [];
  const gaps: string[] = [];

  if (hasStack) strengths.push("La stack attendue est nommée clairement.");
  else gaps.push("Aucune technologie n'est citée : ajoutez la stack exacte de l'offre.");

  if (hasNumbers) strengths.push("Vous utilisez des chiffres concrets, c'est convaincant.");
  else gaps.push("Ajoutez au moins un résultat mesuré (performance, utilisateurs, délais).");

  if (words > 60) strengths.push("La description est assez détaillée pour personnaliser votre dossier.");
  else gaps.push("Le texte est court : copiez l'offre complète pour une analyse plus fiable.");

  const angle =
    application.type === "bourse"
      ? "Mettez en avant votre projet de recherche et l'impact attendu dans votre pays."
      : application.type === "programme"
        ? "Reliez votre expérience aux objectifs du programme, avec un exemple de terrain."
        : "Reliez chaque exigence de l'offre à un projet livré, avec le résultat obtenu.";

  return `**Analyse de l'offre — ${application.organisation}** · ${application.role}

Correspondance estimée avec votre profil : **${hasStack ? "élevée" : "à confirmer"}**.

Points forts détectés :
${strengths.length > 0 ? strengths.map((line) => `• ${line}`).join("\n") : "• Aucun point fort détecté pour l'instant."}

Points à renforcer :
${gaps.length > 0 ? gaps.map((line) => `• ${line}`).join("\n") : "• Rien de bloquant. Travaillez la personnalisation."}

Angle à privilégier : ${angle}

Prochaine étape : adaptez votre CV pour placer en premier les compétences de l'offre, puis envoyez votre dossier avant le ${application.deadline ?? "délai indiqué"}.`;
}

function defaultSuggestions(context: Context): string[] {
  const first = context.applications[0];
  if (!first) {
    return [
      "Rédige une lettre de motivation",
      "Prépare mon entretien",
      "Analyse une offre d'emploi",
    ];
  }
  return [
    `Rédige une lettre pour ${first.organisation}`,
    `Prépare mon entretien pour ${first.organisation}`,
    "Aide-moi à prioriser cette semaine",
  ];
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
        context,
      ),
      suggestions: [
        ...(organisation
          ? [`Prépare l'entretien pour ${organisation}`]
          : ["Prépare mon entretien"]),
        "Rends la lettre plus courte",
        "Ajoute un paragraphe sur mes projets",
      ],
    };
  }

  if (/(entretien|interview|prépar|prepar|question)/.test(lower)) {
    return {
      content: interviewReply(organisation ?? "l'entreprise visée", context),
      suggestions: [
        "Donne-moi 5 questions techniques",
        "Comment parler de mes prétentions salariales ?",
        "Rédige un message de remerciement",
      ],
    };
  }

  if (/(analys|offre|annonce|poste|candidature|dossier)/.test(lower) || organisation) {
    if (found) {
      return {
        content: analysisReply(found, text),
        suggestions: [
          `Rédige une lettre pour ${found.organisation}`,
          "Quelle est ma prochaine relance ?",
          "Aide-moi à prioriser cette semaine",
        ],
      };
    }
    return {
      content: `Je n'ai pas trouvé cette organisation dans votre suivi. Copiez le texte de l'offre (missions, compétences, profil recherché) et je vous donne une analyse, ou choisissez une candidature existante :
${context.applications
  .slice(0, 5)
  .map((app) => `• ${app.organisation} — ${app.role}`)
  .join("\n")}`,
      suggestions: [
        ...(context.applications[0]
          ? [`Analyse l'offre de ${context.applications[0].organisation}`]
          : ["Analyse une offre d'emploi"]),
        "Aide-moi à prioriser cette semaine",
        "Rédige une lettre de motivation",
      ],
    };
  }

  if (/(relance|priorit|semaine|organis|planifi)/.test(lower)) {
    const urgent = context.applications
      .filter((app) => app.nextFollowUp !== null || app.deadline !== null)
      .sort((a, b) =>
        (a.nextFollowUp ?? a.deadline ?? "").localeCompare(b.nextFollowUp ?? b.deadline ?? ""),
      )
      .slice(0, 4);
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
        ...(urgent[0]
          ? [`Rédige la relance pour ${urgent[0].organisation}`]
          : ["Rédige une relance"]),
        "Prépare mon entretien",
        "Aide-moi à prioriser cette semaine",
      ],
    };
  }

  return {
    content: generalReply(context),
    suggestions: defaultSuggestions(context),
  };
}
