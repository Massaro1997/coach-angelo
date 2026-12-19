// Esporta un Trainingsplan da brand/stampa/scheda-<nome>.html con Chrome senza
// finestra, come esporta-stampa.mjs fa per la brochure.
//
//   node scripts/esporta-scheda.mjs                      Anfänger, PDF di prova in brand/stampa/pdf/
//   node scripts/esporta-scheda.mjs intermedio           Fortgeschritten
//   node scripts/esporta-scheda.mjs avanzato             Profi
//   node scripts/esporta-scheda.mjs [nome] --vendita     anche in schede-pronte/<File>.pdf
//                                                        (il file che parte ai clienti: poi deploy)
//
// Intermedio e avanzato: prima python scripts/genera-scheda.py (scrive l'HTML).

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VENDITA = { principiante: "Principiante.pdf", intermedio: "Intermedio.pdf", avanzato: "Avanzato.pdf" };
const nome = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "principiante";
if (!VENDITA[nome]) throw new Error(`Scheda sconosciuta: ${nome} (principiante, intermedio, avanzato)`);
const sorgente = join(root, "brand", "stampa", `scheda-${nome}.html`);
const uscita = join(root, "brand", "stampa", "pdf", `scheda-${nome}.pdf`);
if (!existsSync(sorgente)) throw new Error(`Manca ${sorgente}: python scripts/genera-scheda.py ${nome}`);
mkdirSync(dirname(uscita), { recursive: true });

const CHROME = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error("Chrome non trovato: passalo in CHROME");

// Il tempo virtuale lascia caricare Archivo da Google prima della stampa.
execFileSync(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--virtual-time-budget=12000",
    "--run-all-compositor-stages-before-draw",
    `--print-to-pdf=${uscita}`,
    pathToFileURL(sorgente).href,
  ],
  { stdio: "pipe", timeout: 120000 }
);
console.log(`PDF: ${uscita} (${Math.round(statSync(uscita).size / 1024)} KB)`);

if (process.argv.includes("--vendita")) {
  const vendita = join(root, "schede-pronte", VENDITA[nome]);
  copyFileSync(uscita, vendita);
  console.log(`copiato in ${vendita}: serve il deploy perche' parta ai clienti`);
}
