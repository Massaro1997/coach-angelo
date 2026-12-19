// Le schede pronte (Trainingspläne als PDF) in un posto solo: prezzo, nomi e
// file. La pagina /servizi, il carrello, la cassa e il server leggono da qui.
//
// 18/12/2026: prima il prezzo arrivava dal browser e il server lo prendeva per
// buono. Ora il prezzo che si paga e' sempre quello scritto qui.
//
// I PDF NON stanno in public/: stanno in schede-pronte/ nella radice del repo,
// cosi' non si scaricano gratis da un indirizzo. Il server li allega alla mail
// solo dopo il pagamento (src/lib/negozio.ts).
//
// Una scheda con file: null si vede in pagina ma non si compra ("Bald
// verfügbar"). Quando Angelo manda il PDF: metterlo in schede-pronte/ e
// scrivere qui il nome del file.

export type Lingua = "de" | "it";

export interface SchedaPronta {
  id: string;
  nome: Record<Lingua, string>;
  livello: Record<Lingua, string>;
  esperienza: Record<Lingua, string>;
  /** euro, IVA nessuna (Kleinunternehmer § 19 UStG) */
  prezzo: number;
  /** file dentro schede-pronte/; null = non ancora in vendita */
  file: string | null;
  /** nome dell'allegato nella mail al cliente */
  allegato: string;
  img: string;
}

export const SCHEDE_PRONTE: SchedaPronta[] = [
  {
    id: "scheda-beginner",
    nome: { de: "Trainingsplan Anfänger", it: "Scheda Principiante" },
    livello: { de: "Anfänger", it: "Principiante" },
    esperienza: { de: "0 bis 6 Monate Erfahrung", it: "0-6 mesi di esperienza" },
    prezzo: 25,
    file: "Principiante.pdf",
    allegato: "FitPrimo-Trainingsplan-Anfaenger.pdf",
    img: "/images/services/scheda-beginner-chiaro.jpg",
  },
  {
    id: "scheda-intermediate",
    nome: { de: "Trainingsplan Fortgeschritten", it: "Scheda Intermedio" },
    livello: { de: "Fortgeschritten", it: "Intermedio" },
    esperienza: { de: "6 bis 18 Monate Erfahrung", it: "6-18 mesi di esperienza" },
    prezzo: 25,
    // 19/12/2026: PDF provvisorio scritto da noi (scripts/genera-scheda.py), non
    // ancora quello di Angelo. Quando manda il suo, si sostituisce il file.
    file: "Intermedio.pdf",
    allegato: "FitPrimo-Trainingsplan-Fortgeschritten.pdf",
    img: "/images/services/scheda-intermediate-chiaro.jpg",
  },
  {
    id: "scheda-advanced",
    nome: { de: "Trainingsplan Profi", it: "Scheda Avanzato" },
    livello: { de: "Profi", it: "Avanzato" },
    esperienza: { de: "Über 18 Monate Erfahrung", it: "Oltre 18 mesi di esperienza" },
    prezzo: 25,
    // 19/12/2026: provvisorio come sopra.
    file: "Avanzato.pdf",
    allegato: "FitPrimo-Trainingsplan-Profi.pdf",
    img: "/images/services/scheda-advanced-chiaro-2.jpg",
  },
];

export function schedaDa(id: string | null | undefined): SchedaPronta | null {
  return SCHEDE_PRONTE.find((s) => s.id === id) ?? null;
}

export function inVendita(s: SchedaPronta | null | undefined): s is SchedaPronta {
  return !!s?.file;
}

/** 25 → "25,00 €" */
export function euro(n: number): string {
  return `${n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}
