import { daysUntil, formatDate, formatMonth, parseDate } from "./format";
import type { Application, ApplicationStatus } from "./types";

export const DAY_SHORT = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
export const DAY_LONG = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

export function orgInitials(organisation: string): string {
  return organisation
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function shortDayMonth(value: string | null): string {
  if (!value) return "—";
  const date = parseDate(value);
  return `${String(date.getDate()).padStart(2, "0")} ${formatMonth(date.getMonth()).replace(".", "")}`;
}

export function startOfWeek(base: Date): Date {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return date;
}

export function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function isClosed(application: Application): boolean {
  return application.status === "offre" || application.status === "refus";
}

/** Relance prévue dont la date est passée et qui n'a pas encore été marquée « Relancée ». */
export function isOverdueFollow(application: Application): boolean {
  if (isClosed(application) || application.status === "relancee") return false;
  const days = daysUntil(application.nextFollowUp);
  return days !== null && days < 0;
}

export function statusProgress(status: ApplicationStatus): number {
  switch (status) {
    case "brouillon":
      return 15;
    case "envoyee":
      return 35;
    case "relancee":
      return 55;
    case "entretien":
      return 75;
    case "offre":
      return 100;
    default:
      return 0;
  }
}

/** « jeudi 18 décembre 2026 » */
export function longDate(value: string): string {
  const date = parseDate(value);
  const weekday = DAY_LONG[(date.getDay() + 6) % 7] ?? "";
  return `${weekday} ${date.getDate()} ${formatMonth(date.getMonth())} ${date.getFullYear()}`;
}

/** Modèle de message de relance prêt à copier. */
export function followUpMessage(application: Application, profileName: string): string {
  const sent = application.sentDate ? ` le ${formatDate(application.sentDate)}` : "";
  return [
    `Objet : Relance — ${application.role} (${application.organisation})`,
    "",
    "Bonjour,",
    "",
    `Je me permets de revenir vers vous au sujet de ma candidature pour « ${application.role} »${sent}. Je reste très intéressé par ce dossier et je me tiens à votre disposition pour tout complément d'information ou pour un entretien.`,
    "",
    "Bien cordialement,",
    profileName,
  ].join("\n");
}
