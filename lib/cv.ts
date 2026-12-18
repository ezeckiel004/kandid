import type { Profile } from "./types";

export const CV_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type CvMimeType = (typeof CV_MIME_TYPES)[number];

export const CV_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp";

export const MAX_CV_BYTES = 5 * 1024 * 1024;

export function cvMimeType(file: File): CvMimeType | null {
  if ((CV_MIME_TYPES as readonly string[]).includes(file.type)) {
    return file.type as CvMimeType;
  }
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  return null;
}

export function readFileBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result ?? "");
      const comma = value.indexOf(",");
      resolve(comma >= 0 ? value.slice(comma + 1) : "");
    };
    reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
    reader.readAsDataURL(file);
  });
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

/** Vrai si le profil contient les données issues d'un CV analysé. */
export function hasCv(profile: Profile): boolean {
  return [profile.cvSummary, profile.skills, profile.experience, profile.education].some(
    (value) => value.trim().length > 0,
  );
}

export function cvPreviewLines(profile: Profile): Array<{ label: string; value: string }> {
  return [
    { label: "Poste ciblé", value: profile.targetRole },
    { label: "Ville", value: profile.city },
    { label: "Téléphone", value: profile.phone },
    { label: "Compétences", value: profile.skills },
    { label: "Expériences", value: profile.experience },
    { label: "Formation", value: profile.education },
    { label: "Langues", value: profile.languages },
  ].filter((item) => item.value.trim().length > 0);
}
