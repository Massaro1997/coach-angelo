// Template email ispirati al design del sito Coach Angelo
// Ottimizzati per evitare spam filters

import { TELEFONO, TELEFONO_HREF, WHATSAPP_HREF } from "@/lib/contatto";
import { ANBIETER } from "@/lib/anbieter";

const BASE_URL = "https://www.fitprimo.de";

// Stili comuni - semplificati per evitare spam
const styles = {
  container: `
    font-family: Arial, Helvetica, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    background-color: #171717;
    color: #ffffff;
  `,
  header: `
    background: linear-gradient(135deg, #ff2b3a 0%, #e30613 50%, #b3040f 100%);
    border-bottom: 2px solid #e30613;
    padding: 30px;
    text-align: center;
  `,
  content: `
    padding: 30px;
    background-color: #262626;
  `,
  footer: `
    padding: 20px 30px;
    text-align: center;
    background-color: #171717;
    border-top: 1px solid #404040;
  `,
  button: `
    display: inline-block;
    background: linear-gradient(135deg, #ff2b3a 0%, #e30613 50%, #b3040f 100%);
    color: #ffffff;
    padding: 14px 28px;
    text-decoration: none;
    font-weight: bold;
    border-radius: 8px;
    font-size: 14px;
  `,
  badge: `
    display: inline-block;
    background-color: rgba(227, 6, 19, 0.15);
    color: #e30613;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 15px;
  `,
};

// Il testo che arriva dal modulo va nell'HTML delle mail: prima si neutralizza
// (06/11/2026). Senza, un nome con dentro un link finiva tale e quale nella
// conferma mandata all'indirizzo scritto nel modulo, cioe' a chiunque.
function esc(v: string | null | undefined): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Numero per wa.me: solo cifre, prefisso internazionale; 0176... diventa 49176... */
function numeroWhatsApp(telefono: string): string {
  const cifre = telefono.replace(/\D/g, "");
  if (cifre.startsWith("00")) return cifre.slice(2);
  if (cifre.startsWith("0")) return "49" + cifre.slice(1);
  return cifre;
}

// Logo FitPrimo bianco in PNG (le mail non mostrano gli SVG), fatto dal file
// public/brand/fitprimo/fitprimo-logo-bianco.svg il 06/11/2026.
const LOGO_FITPRIMO_URL = `${BASE_URL}/brand/fitprimo/fitprimo-logo-bianco-email.png`;

// I percorsi del wizard (LeadWizard.tsx, domanda 4) e i valori del vecchio modulo.
const SERVIZI_IT: Record<string, string> = {
  "personal-training": "Personal Training",
  "online-coaching": "Coaching Online",
  trainingsplan: "Scheda personalizzata",
  ernaehrungsberatung: "Consulenza alimentare con Natalie",
  beratung: "Non lo sa ancora, vuole un consiglio",
  nutrition: "Piano Alimentare",
  consultation: "Consulenza Gratuita",
};

const SERVIZI_DE: Record<string, string> = {
  "personal-training": "Personal Training in Köln",
  "online-coaching": "Online Coaching",
  trainingsplan: "Individueller Trainingsplan",
  ernaehrungsberatung: "Ernährungsberatung mit Natalie",
  nutrition: "Ernährungsplan",
};

// Template per notifica nuovo contatto (al proprietario)
export function contactNotificationEmail(data: {
  name: string;
  email: string;
  phone?: string | null;
  service?: string | null;
  message: string;
}) {
  const servizio = data.service ? SERVIZI_IT[data.service] || data.service : "";

  return `
    <!DOCTYPE html>
    <html lang="it">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nuovo contatto da ${esc(data.name)}</title>
    </head>
    <body style="margin: 0; padding: 20px; background-color: #0a0a0a;">
      <div style="${styles.container}">
        <!-- Header con Logo -->
        <div style="${styles.header}">
          <img src="${LOGO_FITPRIMO_URL}" alt="FitPrimo" width="220" style="width: 220px; max-width: 100%; height: auto;" />
        </div>

        <!-- Content -->
        <div style="${styles.content}">
          <div style="text-align: center; margin-bottom: 25px;">
            <span style="${styles.badge}">Nuovo Contatto</span>
            <h2 style="color: #ffffff; font-size: 22px; margin: 10px 0 0 0;">
              Hai ricevuto un nuovo messaggio
            </h2>
          </div>

          <!-- Contact Info -->
          <div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #333;">
                  <span style="color: #888; font-size: 12px;">NOME</span>
                  <div style="color: #ffffff; font-size: 15px; margin-top: 4px;">${esc(data.name)}</div>
                </td>
              </tr>
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #333;">
                  <span style="color: #888; font-size: 12px;">EMAIL</span>
                  <div style="margin-top: 4px;">
                    <a href="mailto:${esc(data.email)}" style="color: #e30613; font-size: 15px; text-decoration: none;">${esc(data.email)}</a>
                  </div>
                </td>
              </tr>
              ${data.phone ? `
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #333;">
                  <span style="color: #888; font-size: 12px;">TELEFONO</span>
                  <div style="margin-top: 4px;">
                    <a href="tel:${esc(data.phone.replace(/[^\d+]/g, ""))}" style="color: #e30613; font-size: 15px; text-decoration: none;">${esc(data.phone)}</a>
                  </div>
                </td>
              </tr>
              ` : ""}
              ${servizio ? `
              <tr>
                <td style="padding: 10px 0;">
                  <span style="color: #888; font-size: 12px;">SERVIZIO RICHIESTO</span>
                  <div style="color: #ffffff; font-size: 15px; margin-top: 4px;">${esc(servizio)}</div>
                </td>
              </tr>
              ` : ""}
            </table>
          </div>

          <!-- Message -->
          <div style="background-color: #171717; border-radius: 12px; padding: 20px;">
            <span style="color: #888; font-size: 12px;">MESSAGGIO</span>
            <p style="color: #e5e5e5; font-size: 15px; line-height: 1.6; margin: 10px 0 0 0; white-space: pre-wrap;">${esc(data.message)}</p>
          </div>

          <!-- Action Button -->
          <div style="text-align: center; margin-top: 25px;">
            <a href="mailto:${esc(data.email)}" style="${styles.button}">
              Rispondi via Email
            </a>
            ${data.phone ? `
            <p style="margin-top: 15px;">
              <a href="https://wa.me/${numeroWhatsApp(data.phone)}" style="color: #22c55e; text-decoration: none;">
                Contatta su WhatsApp
              </a>
            </p>
            ` : ""}
          </div>
        </div>

        <!-- Footer -->
        <div style="${styles.footer}">
          <p style="color: #666; font-size: 12px; margin: 0;">
            FitPrimo - <a href="${BASE_URL}" style="color: #888; text-decoration: none;">fitprimo.de</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// ---------------------------------------------------------------- schede pronte
// 18/12/2026: le mail del negozio, rifatte. Prima erano in italiano anche per
// i clienti tedeschi, col marchio "Coach Angelo" e la promessa dei video
// dimostrativi che nel PDF non ci sono.
//
// La mail al cliente e' nella lingua del sito al momento dell'acquisto e vale
// anche come:
// - Kaufbeleg (Kleinbetragsrechnung, § 33 UStDV): venditore con indirizzo,
//   data, cosa, importo, nota § 19 UStG;
// - conferma su supporto durevole del consenso alla perdita del recesso per
//   un contenuto digitale (§ 312f Abs. 3 BGB).

export interface RigaScheda {
  nome: string;
  prezzo: number;
}

export interface DatiMailScheda {
  lingua: "de" | "it";
  nome: string;
  numero: string;
  data: Date;
  righe: RigaScheda[];
  totale: number;
}

const eur2 = (n: number) =>
  `${n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

function testiScheda(d: DatiMailScheda) {
  const vorname = vornameDa(d.nome);
  const de = d.lingua === "de";
  const giorno = d.data.toLocaleDateString(de ? "de-DE" : "it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Berlin",
  });
  const venditore = `${ANBIETER.name}, FitPrimo, ${ANBIETER.strasse}, ${ANBIETER.ort}`;
  // WhatsApp con un testo da cliente, non quello della consulenza gratuita
  const whatsapp = `https://wa.me/${numeroWhatsApp(TELEFONO)}?text=${encodeURIComponent(
    de
      ? "Hallo Angelo, ich habe einen Trainingsplan gekauft und eine Frage."
      : "Ciao Angelo, ho comprato una scheda e ho una domanda."
  )}`;
  return {
    whatsapp,
    vorname,
    giorno,
    venditore,
    oggetto: de
      ? d.righe.length > 1
        ? "Deine Trainingspläne von FitPrimo"
        : "Dein Trainingsplan von FitPrimo"
      : d.righe.length > 1
        ? "Le tue schede FitPrimo"
        : "La tua scheda FitPrimo",
    saluto: de ? `Hallo${vorname ? ` ${vorname}` : ""}!` : `Ciao${vorname ? ` ${vorname}` : ""}!`,
    sotto: de ? "Danke für deinen Kauf." : "Grazie per l'acquisto.",
    allegato: de
      ? `Im Anhang findest du ${d.righe.length > 1 ? "deine Trainingspläne" : "deinen Trainingsplan"} als PDF. Speicher ${d.righe.length > 1 ? "sie" : "ihn"} am besten gleich auf dem Handy, dann ${d.righe.length > 1 ? "hast du sie" : "hast du ihn"} im Studio dabei.`
      : `In allegato trovi ${d.righe.length > 1 ? "le tue schede" : "la tua scheda"} in PDF. ${d.righe.length > 1 ? "Salvale" : "Salvala"} subito sul telefono, cosi' in palestra ${d.righe.length > 1 ? "le hai" : "ce l'hai"} con te.`,
    domande: de ? "Fragen zum Plan oder zur Technik?" : "Domande sulla scheda o sulla tecnica?",
    domandeTesto: de
      ? "Schreib Angelo auf WhatsApp oder ruf ihn an:"
      : "Scrivi ad Angelo su WhatsApp o chiamalo:",
    belegTitolo: de ? "Kaufbeleg" : "Ricevuta d'acquisto",
    bestellnummer: de ? "Bestellnummer" : "Numero ordine",
    datum: de ? "Datum" : "Data",
    gesamt: de ? "Gesamt" : "Totale",
    ust: de
      ? "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet."
      : "Nessuna IVA: piccola impresa ai sensi del § 19 UStG tedesco.",
    verkaeufer: de ? "Verkäufer" : "Venditore",
    widerruf: de
      ? "Du hast beim Kauf ausdrücklich zugestimmt, dass wir dir den Plan vor Ablauf der Widerrufsfrist schicken, und bestätigt, dass du damit dein Widerrufsrecht verlierst."
      : "Al momento dell'acquisto hai acconsentito espressamente a ricevere la scheda prima della fine del periodo di recesso e hai confermato di sapere che cosi' perdi il diritto di recesso.",
    agb: de ? "AGB und Widerrufsbelehrung" : "Termini e informativa sul recesso",
    firma: de ? "Viel Erfolg beim Training!" : "Buon allenamento!",
    piede: de
      ? "Du bekommst diese E-Mail, weil du auf fitprimo.de einen Trainingsplan gekauft hast."
      : "Ricevi questa email perche' hai comprato una scheda su fitprimo.de.",
  };
}

export function schedaProntaOggetto(d: DatiMailScheda): string {
  return testiScheda(d).oggetto;
}

export function schedaProntaEmail(d: DatiMailScheda) {
  const t = testiScheda(d);
  const righe = d.righe
    .map(
      (r) => `
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #333; color: #e5e5e5; font-size: 14px;">${esc(r.nome)} (PDF)</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #333; color: #e5e5e5; font-size: 14px; text-align: right; white-space: nowrap;">${eur2(r.prezzo)}</td>
              </tr>`
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="${d.lingua}">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${t.oggetto}</title>
    </head>
    <body style="margin: 0; padding: 20px; background-color: #0a0a0a;">
      <div style="${styles.container}">
        <div style="${styles.header}">
          <img src="${LOGO_FITPRIMO_URL}" alt="FitPrimo" width="220" style="width: 220px; max-width: 100%; height: auto;" />
        </div>

        <div style="${styles.content}">
          <div style="text-align: center; margin-bottom: 25px;">
            <h2 style="color: #ffffff; font-size: 24px; margin: 0 0 8px 0;">${esc(t.saluto)}</h2>
            <p style="color: #a3a3a3; font-size: 15px; margin: 0;">${t.sotto}</p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <p style="color: #e5e5e5; line-height: 1.7; margin: 0; font-size: 15px;">${t.allegato}</p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h3 style="color: #ffffff; font-size: 16px; margin: 0 0 10px 0;">${t.domande}</h3>
            <p style="color: #a3a3a3; line-height: 1.6; margin: 0 0 10px 0; font-size: 14px;">${t.domandeTesto}</p>
            <p style="margin: 6px 0; font-size: 14px;">
              <a href="${t.whatsapp}" style="color: #22c55e; text-decoration: none;">WhatsApp: ${TELEFONO}</a>
            </p>
            <p style="margin: 6px 0; font-size: 14px;">
              <a href="${TELEFONO_HREF}" style="color: #ff2b3a; text-decoration: none;">${d.lingua === "de" ? "Telefon" : "Telefono"}: ${TELEFONO}</a>
            </p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px;">
            <h3 style="color: #ffffff; font-size: 15px; margin: 0 0 12px 0;">${t.belegTitolo}</h3>
            <p style="color: #a3a3a3; font-size: 13px; line-height: 1.6; margin: 0 0 10px 0;">
              ${t.bestellnummer}: ${esc(d.numero)}<br>
              ${t.datum}: ${t.giorno}
            </p>
            <table style="width: 100%; border-collapse: collapse;">
              ${righe}
              <tr>
                <td style="padding: 12px 0 0 0; color: #ffffff; font-weight: bold; font-size: 14px;">${t.gesamt}</td>
                <td style="padding: 12px 0 0 0; color: #ff2b3a; font-weight: bold; font-size: 16px; text-align: right; white-space: nowrap;">${eur2(d.totale)}</td>
              </tr>
            </table>
            <p style="color: #a3a3a3; font-size: 12px; line-height: 1.6; margin: 12px 0 0 0;">
              ${t.ust}<br>
              ${t.verkaeufer}: ${esc(t.venditore)}
            </p>
            <p style="color: #a3a3a3; font-size: 12px; line-height: 1.6; margin: 12px 0 0 0;">
              ${t.widerruf}
              <a href="${BASE_URL}/termini#widerruf" style="color: #ff2b3a; text-decoration: none;">${t.agb}</a>
            </p>
          </div>
        </div>

        <div style="${styles.footer}">
          <p style="color: #a3a3a3; font-size: 13px; margin: 0 0 8px 0;">${t.firma}</p>
          <p style="color: #888; font-size: 13px; margin: 0;">Angelo, FitPrimo</p>
          <p style="color: #666; font-size: 11px; line-height: 1.6; margin: 15px 0 0 0;">
            <a href="${BASE_URL}" style="color: #888; text-decoration: none;">www.fitprimo.de</a>
            &nbsp;·&nbsp;
            <a href="${BASE_URL}/impressum" style="color: #888; text-decoration: none;">Impressum</a><br>
            ${t.piede}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/** La stessa mail in solo testo. */
export function schedaProntaText(d: DatiMailScheda): string {
  const t = testiScheda(d);
  return [
    t.saluto,
    "",
    t.sotto,
    t.allegato,
    "",
    t.domande,
    `WhatsApp: ${t.whatsapp}`,
    `${d.lingua === "de" ? "Telefon" : "Telefono"}: ${TELEFONO}`,
    "",
    `${t.belegTitolo}`,
    `${t.bestellnummer}: ${d.numero}`,
    `${t.datum}: ${t.giorno}`,
    ...d.righe.map((r) => `${r.nome} (PDF): ${eur2(r.prezzo)}`),
    `${t.gesamt}: ${eur2(d.totale)}`,
    t.ust,
    `${t.verkaeufer}: ${t.venditore}`,
    "",
    t.widerruf,
    `${t.agb}: ${BASE_URL}/termini#widerruf`,
    "",
    t.firma,
    "Angelo, FitPrimo",
    `${BASE_URL} · Impressum: ${BASE_URL}/impressum`,
  ].join("\n");
}

/** Avviso interno (ad Angelo e Calogero) di una scheda venduta. */
export function schedaVendutaAvviso(d: {
  nome: string;
  email: string;
  numero: string;
  righe: RigaScheda[];
  totale: number;
  pdfInviato: boolean;
  errore?: string | null;
}) {
  const righe = d.righe.map((r) => `<li>${esc(r.nome)}: ${eur2(r.prezzo)}</li>`).join("");
  return `
    <div style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.6">
      <p>Scheda pronta venduta sul sito, ordine <strong>${esc(d.numero)}</strong>.</p>
      <p>Cliente: <strong>${esc(d.nome)}</strong>, <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>
      <ul>${righe}</ul>
      <p>Incassati: <strong>${eur2(d.totale)}</strong> (Stripe)</p>
      ${
        d.pdfInviato
          ? `<p style="color:#15803d">PDF mandato al cliente.</p>`
          : `<p style="color:#b91c1c"><strong>Il PDF NON e' partito.</strong> Mandalo a mano al cliente.${d.errore ? `<br><span style="color:#666;font-size:12px">${esc(d.errore)}</span>` : ""}</p>`
      }
    </div>`;
}

/*
  Conferma al cliente che ha compilato il wizard. In tedesco e con il marchio
  FitPrimo dal 06/11/2026: prima era in italiano ("Ho ricevuto il tuo
  messaggio - Coach Angelo") con il pulsante verso angelocoach.com, mentre il
  sito e' solo in tedesco. Il mittente resta info@angelocoach.com: il dominio
  verificato su Resend e' quello.
*/
export const CONTACT_CONFIRMATION_SUBJECT = "Deine Anfrage bei FitPrimo ist angekommen";

// Solo il nome, e solo lettere: un "nome" come www.esempio.com nella conferma
// diventerebbe un link cliccabile mandato a un indirizzo qualsiasi.
function vornameDa(name: string): string {
  const primo = name.trim().split(/\s+/)[0] || "";
  return primo.replace(/[^\p{L}\p{M}'-]/gu, "").slice(0, 40);
}

export function contactConfirmationEmail(data: {
  name: string;
  service?: string | null;
}) {
  const vorname = vornameDa(data.name);
  const leistung = data.service ? SERVIZI_DE[data.service] : undefined;

  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${CONTACT_CONFIRMATION_SUBJECT}</title>
    </head>
    <body style="margin: 0; padding: 20px; background-color: #0a0a0a;">
      <div style="${styles.container}">
        <!-- Header con Logo -->
        <div style="${styles.header}">
          <img src="${LOGO_FITPRIMO_URL}" alt="FitPrimo" width="220" style="width: 220px; max-width: 100%; height: auto;" />
        </div>

        <!-- Content -->
        <div style="${styles.content}">
          <div style="text-align: center; margin-bottom: 25px;">
            <h2 style="color: #ffffff; font-size: 24px; margin: 0 0 8px 0;">
              Hallo${vorname ? ` ${esc(vorname)}` : ""}!
            </h2>
            <p style="color: #a3a3a3; font-size: 15px; margin: 0;">
              Deine Anfrage ist angekommen.
            </p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <p style="color: #e5e5e5; line-height: 1.7; margin: 0; font-size: 15px;">
              Danke, dass du dich bei FitPrimo meldest.<br><br>
              ${leistung ? `Du interessierst dich für: <strong style="color: #ffffff;">${esc(leistung)}</strong><br><br>` : ""}
              Angelo meldet sich innerhalb von <strong style="color: #ffffff;">24 Stunden</strong> bei dir, um deine
              kostenlose Erstberatung zu vereinbaren. Das Gespräch ist unverbindlich.
            </p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h3 style="color: #ffffff; font-size: 16px; margin: 0 0 12px 0;">
              Du willst nicht warten?
            </h3>
            <p style="color: #a3a3a3; line-height: 1.6; margin: 0 0 10px 0; font-size: 14px;">
              Schreib Angelo direkt oder ruf ihn an:
            </p>
            <p style="margin: 6px 0; font-size: 14px;">
              <a href="${WHATSAPP_HREF}" style="color: #22c55e; text-decoration: none;">WhatsApp: ${TELEFONO}</a>
            </p>
            <p style="margin: 6px 0; font-size: 14px;">
              <a href="${TELEFONO_HREF}" style="color: #ff2b3a; text-decoration: none;">Telefon: ${TELEFONO}</a>
            </p>
          </div>

          <div style="background-color: #171717; border-radius: 12px; padding: 20px;">
            <h3 style="color: #ffffff; font-size: 15px; margin: 0 0 12px 0;">
              Bis dahin
            </h3>
            <p style="color: #a3a3a3; line-height: 1.6; margin: 0 0 8px 0; font-size: 14px;">
              Auf Instagram zeigen wir Training und Ernährung aus dem Alltag bei FitPrimo.
            </p>
            <p style="margin: 8px 0 0 0; font-size: 14px;">
              <a href="https://www.instagram.com/am_fitprimo" style="color: #ff2b3a; text-decoration: none;">
                Instagram: @am_fitprimo
              </a>
            </p>
          </div>

          <div style="text-align: center; margin-top: 25px;">
            <a href="${BASE_URL}" style="${styles.button}">
              Zur Website
            </a>
          </div>
        </div>

        <!-- Footer -->
        <div style="${styles.footer}">
          <p style="color: #a3a3a3; font-size: 13px; margin: 0 0 8px 0;">
            Sportliche Grüße
          </p>
          <p style="color: #888; font-size: 13px; margin: 0;">
            Angelo, FitPrimo
          </p>
          <p style="color: #666; font-size: 11px; line-height: 1.6; margin: 15px 0 0 0;">
            FitPrimo · Personal Training und Ernährungsberatung in Köln<br>
            <a href="${BASE_URL}" style="color: #888; text-decoration: none;">www.fitprimo.de</a>
            &nbsp;·&nbsp;
            <a href="${BASE_URL}/impressum" style="color: #888; text-decoration: none;">Impressum</a><br>
            Du bekommst diese E-Mail, weil du auf fitprimo.de eine Anfrage gestellt hast.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/** La stessa conferma in solo testo, per i programmi di posta senza HTML. */
export function contactConfirmationText(data: { name: string; service?: string | null }) {
  const vorname = vornameDa(data.name);
  const leistung = data.service ? SERVIZI_DE[data.service] : undefined;
  return [
    `Hallo${vorname ? ` ${vorname}` : ""}!`,
    "",
    "Deine Anfrage ist angekommen. Danke, dass du dich bei FitPrimo meldest.",
    leistung ? `Du interessierst dich für: ${leistung}` : null,
    "",
    "Angelo meldet sich innerhalb von 24 Stunden bei dir, um deine kostenlose Erstberatung zu vereinbaren. Das Gespräch ist unverbindlich.",
    "",
    "Du willst nicht warten? Schreib Angelo direkt oder ruf ihn an:",
    `WhatsApp: ${WHATSAPP_HREF}`,
    `Telefon: ${TELEFONO}`,
    "",
    "Sportliche Grüße",
    "Angelo, FitPrimo",
    "",
    "FitPrimo · Personal Training und Ernährungsberatung in Köln",
    `${BASE_URL} · Impressum: ${BASE_URL}/impressum`,
  ]
    .filter((r) => r !== null)
    .join("\n");
}
