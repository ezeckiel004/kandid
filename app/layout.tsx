import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import "./dashboard.css";
import "./landing.css";
import "./responsive.css";
import "./redesign.css";
import "./landing-motion.css";
import "./auth-editorial.css";
import "./kandid-board.css";
import "./kandid-cards.css";
import "./kandid-pages.css";
import "./kandid-insights.css";
import "./kandid-secondary.css";
import "./kandid-dash.css";
import "./kandid-dash-pages.css";
import "./kandid-landing.css";
import "./kandid-landing-sections.css";
import "./kandid-auth.css";
import "./kandid-code.css";
import "./kandid-media.css";
import "./kandid-cv.css";
import "./kandid-theme.css";

export const metadata: Metadata = {
  title: "Kandid — Suivi de candidatures et de bourses",
  description:
    "Kandid réunit vos candidatures d'emploi, de bourse et de programme dans un seul tableau de bord, avec un assistant IA pour vos lettres et vos entretiens.",
};

export const viewport: Viewport = {
  themeColor: "#f4f6fb",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `
try {
  var raw = localStorage.getItem('kantchi.preferences.v1');
  var prefs = raw ? JSON.parse(raw) : null;
  document.documentElement.dataset.theme = prefs && prefs.theme === 'dark' ? 'dark' : 'light';
} catch (error) {
  document.documentElement.dataset.theme = 'light';
}
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" data-theme="light" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
