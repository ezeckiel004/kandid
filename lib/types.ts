export type ApplicationType = "emploi" | "bourse" | "programme";

export type ApplicationStatus =
  | "brouillon"
  | "envoyee"
  | "relancee"
  | "entretien"
  | "offre"
  | "refus";

export interface Application {
  id: string;
  organisation: string;
  role: string;
  type: ApplicationType;
  status: ApplicationStatus;
  location: string;
  sentDate: string | null;
  deadline: string | null;
  nextFollowUp: string | null;
  notes: string;
}

export interface Profile {
  name: string;
  email: string;
  city: string;
  targetRole: string;
  headline: string;
  phone: string;
  skills: string;
  experience: string;
  education: string;
  languages: string;
  cvSummary: string;
}

export interface Preferences {
  theme: "dark" | "light";
  notifications: boolean;
  weeklyDigest: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  imageUrl?: string;
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  brouillon: "Brouillon",
  envoyee: "Envoyée",
  relancee: "Relancée",
  entretien: "Entretien",
  offre: "Offre",
  refus: "Refus",
};

export const STATUS_ORDER: ApplicationStatus[] = [
  "brouillon",
  "envoyee",
  "relancee",
  "entretien",
  "offre",
  "refus",
];

export const TYPE_LABELS: Record<ApplicationType, string> = {
  emploi: "Emploi",
  bourse: "Bourse",
  programme: "Programme",
};
