import type { Application } from "./types";

const MONTHS_FR = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

const MONTHS_LONG_FR = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** Date locale stable, sans décalage de fuseau horaire. */
export function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map((part) => Number(part));
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

export function toISODate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = parseDate(value);
  return `${date.getDate()} ${MONTHS_FR[date.getMonth()] ?? ""} ${date.getFullYear()}`;
}

export function formatMonth(monthIndex: number): string {
  return MONTHS_FR[((monthIndex % 12) + 12) % 12] ?? "";
}

export function formatMonthLong(monthIndex: number): string {
  return MONTHS_LONG_FR[((monthIndex % 12) + 12) % 12] ?? "";
}

/** Nombre de jours entre aujourd'hui et une date (négatif = passé). */
export function daysUntil(value: string | null, reference: Date = new Date()): number | null {
  if (!value) return null;
  const target = parseDate(value);
  const today = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function relativeDeadline(value: string | null, reference: Date = new Date()): string {
  const days = daysUntil(value, reference);
  if (days === null) return "Aucune échéance";
  if (days < 0) return `En retard de ${Math.abs(days)} j`;
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Demain";
  if (days <= 30) return `Dans ${days} jours`;
  const months = Math.round(days / 30);
  return months <= 1 ? "Dans 1 mois" : `Dans ${months} mois`;
}

export interface DashboardStats {
  total: number;
  pending: number;
  interviews: number;
  closed: number;
  offers: number;
  refused: number;
  responseRate: number;
  followUpsSoon: number;
}

export function computeStats(applications: Application[]): DashboardStats {
  const total = applications.length;
  const pending = applications.filter(
    (a) => a.status === "envoyee" || a.status === "relancee",
  ).length;
  const interviews = applications.filter((a) => a.status === "entretien").length;
  const offers = applications.filter((a) => a.status === "offre").length;
  const refused = applications.filter((a) => a.status === "refus").length;
  const sent = applications.filter((a) => a.sentDate !== null).length;
  const answered = interviews + offers + refused;
  const responseRate = sent === 0 ? 0 : Math.round((answered / sent) * 100);
  const followUpsSoon = applications.filter((a) => {
    const days = daysUntil(a.nextFollowUp);
    return days !== null && days >= 0 && days <= 7;
  }).length;

  return {
    total,
    pending,
    interviews,
    closed: offers + refused,
    offers,
    refused,
    responseRate,
    followUpsSoon,
  };
}

export interface MonthPoint {
  label: string;
  year: number;
  total: number;
  emploi: number;
  bourse: number;
  programme: number;
}

/** Six derniers mois, du plus ancien au plus récent. */
export function monthlyActivity(
  applications: Application[],
  reference: Date = new Date(),
): MonthPoint[] {
  const points: MonthPoint[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(reference.getFullYear(), reference.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
    const inMonth = applications.filter((a) => a.sentDate?.startsWith(key));
    points.push({
      label: formatMonth(date.getMonth()),
      year: date.getFullYear(),
      total: inMonth.length,
      emploi: inMonth.filter((a) => a.type === "emploi").length,
      bourse: inMonth.filter((a) => a.type === "bourse").length,
      programme: inMonth.filter((a) => a.type === "programme").length,
    });
  }
  return points;
}

export function sortByFollowUp(applications: Application[]): Application[] {
  return [...applications]
    .filter((a) => a.nextFollowUp !== null)
    .sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""));
}
