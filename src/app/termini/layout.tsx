import type { Metadata } from "next";

const siteUrl = "https://www.fitprimo.de";

export const metadata: Metadata = {
  // 18/12/2026: il sito e' in tedesco, il titolo era in italiano e col marchio vecchio
  title: "AGB und Widerrufsbelehrung",
  description: "Allgemeine Geschäftsbedingungen und Widerrufsbelehrung von FitPrimo, Personal Training in Köln: Trainingspläne als PDF, Coaching und Personal Training.",
  alternates: { canonical: `${siteUrl}/termini` },
};

export default function TerminiLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
