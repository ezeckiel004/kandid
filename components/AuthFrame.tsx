import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

const POINTS = [
  "Tous vos dossiers, emplois et bourses, au même endroit",
  "Des relances et échéances qui ne passent plus inaperçues",
  "Un assistant IA pour vos lettres et vos entretiens",
  "Vos données restent dans votre navigateur",
];

export function AuthFrame({
  children,
  sideTitle,
  sideText,
}: {
  children: ReactNode;
  sideTitle: string;
  sideText: string;
}) {
  return (
    <div className="page">
      <div className="auth-shell">
        <aside className="auth-side">
          <Logo />
          <div className="auth-quote">
            <h2>{sideTitle}</h2>
            <p>{sideText}</p>
            <div className="auth-points">
              {POINTS.map((point) => (
                <div className="auth-point" key={point}>
                  <i>
                    <Check size={14} strokeWidth={2.6} />
                  </i>
                  {point}
                </div>
              ))}
            </div>
          </div>
          <Link href="/" className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }}>
            <ArrowLeft size={15} />
            Retour à l&apos;accueil
          </Link>
        </aside>

        <main className="auth-main">
          <div className="auth-card glass halo">{children}</div>
        </main>
      </div>
    </div>
  );
}
