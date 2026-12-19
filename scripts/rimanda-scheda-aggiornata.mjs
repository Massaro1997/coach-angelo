// Manda a chi ha gia' comprato una scheda pronta la versione nuova del PDF,
// con una mail che dice che e' la versione aggiornata (19/12/2026: il
// Trainingsplan Anfänger rifatto nello stile FitPrimo, primo cliente
// FP-I1QDLXH2).
//
//   node scripts/rimanda-scheda-aggiornata.mjs FP-I1QDLXH2           guarda soltanto
//   node scripts/rimanda-scheda-aggiornata.mjs FP-I1QDLXH2 --invia   manda la mail
//
// Legge DATABASE_URL e RESEND_API_KEY da .env, il PDF da schede-pronte/.
// Stesso mittente e stesso stile della mail di consegna (src/lib/negozio.ts,
// src/lib/email-templates.ts, guscio in src/lib/mail-chiara.ts).
//
//   --prova indirizzo@...   manda la stessa mail a un altro indirizzo (oggetto "[Prova] ..."),
//                           per vederla nella casella prima di mandarla al cliente.
//
// Il logo viaggia allegato in linea (cid:logo): si vede anche prima del deploy.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
// Stesso guscio chiaro della mail di consegna (Node 24 legge il .ts da solo).
import { guscioChiaro, paragrafo, titoletto, elenco, bottone } from "../src/lib/mail-chiara.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const riga of readFileSync(join(root, ".env"), "utf8").split(/\r?\n/)) {
  const m = riga.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
}

const numero = (process.argv[2] || "").toUpperCase();
const INVIA = process.argv.includes("--invia") || process.argv.includes("--prova");
if (!/^FP-[A-Z0-9]{8}$/.test(numero)) throw new Error("Numero ordine tipo FP-I1QDLXH2");

const FILE = { "scheda-beginner": ["Principiante.pdf", "FitPrimo-Trainingsplan-Anfaenger.pdf"] };
const BASE_URL = "https://www.fitprimo.de";
const TELEFONO = "+49 176 93193043";

const prisma = new PrismaClient();
const coda = numero.slice(3).toLowerCase();
const ordini = await prisma.order.findMany({ where: { id: { endsWith: coda } } });
if (ordini.length !== 1) throw new Error(`Ordini trovati per ${numero}: ${ordini.length}`);
const o = ordini[0];
const righe = o.items || [];
console.log({ numero, nome: `${o.firstName} ${o.lastName}`, email: o.email, stato: o.status, lingua: o.lingua, consegnato: o.consegnatoAt, righe: righe.map((r) => r.id) });
if (o.status !== "completed") throw new Error("Ordine non pagato: niente mail");

const allegati = righe.map((r) => {
  const f = FILE[r.id];
  if (!f) throw new Error(`Nessun PDF nuovo per ${r.id}`);
  return { filename: f[1], content: readFileSync(join(root, "schede-pronte", f[0])) };
});

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nome = (o.firstName || "").trim();
const oggetto = "Dein Trainingsplan Anfänger: jetzt mit Bild zu jeder Übung";
const blocco = (testo) =>
  `<div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">${testo}</div>`;

const WHATSAPP = `https://wa.me/4917693193043?text=${encodeURIComponent("Hallo Angelo, ich habe einen Trainingsplan gekauft und eine Frage.")}`;
const html = guscioChiaro({
  lingua: "de",
  titolo: oggetto,
  saluto: `Hallo${nome ? ` ${esc(nome)}` : ""}!`,
  sotto: "Dein Trainingsplan ist jetzt fertig.",
  corpo: [
    paragrafo("Seit der letzten E-Mail haben wir den Plan noch einmal verbessert. Die fertige Version findest du im Anhang, für dich natürlich kostenlos."),
    titoletto("Was neu ist"),
    elenco([
      "Zu jeder Übung gibt es jetzt ein Bild: Gerät, Haltung und die Muskeln, die arbeiten.",
      "Training A und Training B stehen auf je einer Seite, auf Seite 5 trägst du deine Gewichte ein. Drei Blätter reichen fürs Studio.",
      "Der ganze Plan hat jetzt 6 Seiten statt 9.",
    ]),
    paragrafo("Die Übungen sind dieselben geblieben. Hast du schon angefangen, machst du einfach weiter.", true),
    titoletto("Fragen zum Plan oder zur Technik?"),
    paragrafo("Antworte einfach auf diese E-Mail oder schreib Angelo direkt:"),
    bottone(WHATSAPP, "Angelo auf WhatsApp schreiben"),
    paragrafo(`Oder ruf ihn an: <a href="tel:+4917693193043" style="color: #121214; font-weight: 700; text-decoration: none;">${TELEFONO}</a>`),
  ].join("\n"),
  chiusura: "Viel Erfolg beim Training!",
  piede: `Bestellung ${esc(numero)}. Du bekommst diese E-Mail, weil du auf fitprimo.de einen Trainingsplan gekauft hast.`,
  logo: "cid:logo",
});

const text = [
  `Hallo${nome ? ` ${nome}` : ""}!`,
  "",
  "Seit der letzten E-Mail haben wir den Plan noch einmal verbessert. Die fertige Version findest du im Anhang, für dich natürlich kostenlos.",
  "",
  "Was neu ist:",
  "Zu jeder Übung gibt es jetzt ein Bild: Gerät, Haltung und die Muskeln, die arbeiten.",
  "Training A und Training B stehen auf je einer Seite, auf Seite 5 trägst du deine Gewichte ein. Drei Blätter reichen fürs Studio.",
  "Der ganze Plan hat jetzt 6 Seiten statt 9.",
  "",
  "Die Übungen sind dieselben geblieben. Hast du schon angefangen, machst du einfach weiter.",
  "",
  `Fragen? Antworte einfach auf diese E-Mail oder schreib Angelo auf WhatsApp: ${TELEFONO}`,
  "",
  "Viel Erfolg beim Training!",
  "Angelo, FitPrimo",
  `${BASE_URL} · Impressum: ${BASE_URL}/impressum`,
  `Bestellung ${numero}`,
].join("\n");

if (!INVIA) {
  console.log(`\nProva: niente inviato. Oggetto "${oggetto}", allegati ${allegati.map((a) => `${a.filename} (${Math.round(a.content.length / 1024)} KB)`).join(", ")}`);
  await prisma.$disconnect();
  process.exit(0);
}

const iProva = process.argv.indexOf("--prova");
const destinatario = iProva > 0 ? process.argv[iProva + 1] : o.email;
if (!destinatario || !destinatario.includes("@")) throw new Error("--prova vuole un indirizzo");
const logo = {
  filename: "fitprimo.png",
  content: readFileSync(join(root, "public", "brand", "fitprimo", "fitprimo-logo-colore-email.png")),
  contentId: "logo",
};
const resend = new Resend(process.env.RESEND_API_KEY);
const { data, error } = await resend.emails.send({
  from: "FitPrimo <info@angelocoach.com>",
  to: destinatario,
  replyTo: "angelocoach74@gmail.com",
  subject: iProva > 0 ? `[Prova] ${oggetto}` : oggetto,
  html,
  text,
  attachments: [...allegati, logo],
});
if (error) throw new Error(`Resend ${error.name}: ${error.message}`);
console.log(`Inviata a ${destinatario}, id Resend ${data?.id}`);
await prisma.$disconnect();
