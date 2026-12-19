// Guscio CHIARO delle mail FitPrimo ai clienti (19/12/2026, Calogero: "ci vuole
// un layout più fresco, bianco e in linea col sito"). Prima erano nere con la
// fascia rossa in cima.
//
// Nessun import e solo sintassi che Node toglie da sé: lo usano sia il sito
// (src/lib/email-templates.ts) sia gli script lanciati con node
// (scripts/rimanda-scheda-aggiornata.mjs).
//
// Tabelle e stili in linea: Gmail e Outlook ignorano quasi tutto il resto.
// Archivo e Kanit arrivano da Google Fonts dove la posta li carica (Apple Mail,
// iOS); altrove Arial.

export const MAIL_BASE_URL = "https://www.fitprimo.de";
/** PNG: le mail non mostrano gli SVG. Fatto da public/brand/fitprimo/fitprimo-logo-colore.svg. */
export const LOGO_COLORE_URL = `${MAIL_BASE_URL}/brand/fitprimo/fitprimo-logo-colore-email.png`;

const FONT = "'Archivo', Arial, Helvetica, sans-serif";
const FONT_TITOLO = "'Kanit', 'Arial Black', Arial, sans-serif";
const NERO = "#121214";
const TESTO = "#3f3f46";
const GRIGIO = "#71717a";
const LINEA = "#e4e4e7";
const FONDO = "#f4f4f5";
const ROSSO = "#e30613";
const SFUMATO = "linear-gradient(135deg, #ff2b3a 0%, #e30613 50%, #b3040f 100%)";

export function paragrafo(html: string, piccolo = false): string {
  return `<p style="margin: 0 0 16px 0; font-family: ${FONT}; font-size: ${piccolo ? 13 : 15}px; line-height: 1.65; color: ${piccolo ? GRIGIO : TESTO};">${html}</p>`;
}

export function titoletto(testo: string): string {
  return `<h2 style="margin: 28px 0 10px 0; font-family: ${FONT}; font-size: 17px; line-height: 1.3; font-weight: 700; color: ${NERO};">${testo}</h2>`;
}

/** Elenco con un punto rosso per voce. */
export function elenco(voci: string[]): string {
  const righe = voci
    .map(
      (v) => `<tr>
        <td width="18" valign="top" style="padding: 9px 0 0 0;"><div style="width: 7px; height: 7px; border-radius: 4px; background-color: ${ROSSO};"></div></td>
        <td style="padding: 0 0 10px 0; font-family: ${FONT}; font-size: 15px; line-height: 1.6; color: ${TESTO};">${v}</td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 8px 0;">${righe}</table>`;
}

/** Riquadro grigio chiaro, come le card del sito. */
export function riquadro(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 16px 0;"><tr><td style="background-color: ${FONDO}; border-radius: 12px; padding: 18px 20px; font-family: ${FONT}; font-size: 14px; line-height: 1.6; color: ${TESTO};">${html}</td></tr></table>`;
}

/** Bottone pieno, rosso sfumato e tondo come i bottoni del sito. */
export function bottone(href: string, testo: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 6px 0 14px 0;"><tr>
    <td style="border-radius: 999px; background-color: ${ROSSO}; background-image: ${SFUMATO};">
      <a href="${href}" style="display: inline-block; padding: 14px 28px; font-family: ${FONT}; font-size: 15px; font-weight: 700; line-height: 1; color: #ffffff; text-decoration: none; border-radius: 999px;">${testo}</a>
    </td>
  </tr></table>`;
}

/** Riga etichetta / valore per ricevute (Kaufbeleg). */
export function rigaConto(sinistra: string, destra: string, forte = false): string {
  const s = forte
    ? `font-weight: 700; color: ${NERO}; font-size: 15px; padding: 12px 0 0 0;`
    : `color: ${TESTO}; font-size: 14px; padding: 9px 0; border-bottom: 1px solid ${LINEA};`;
  return `<tr><td style="font-family: ${FONT}; ${s}">${sinistra}</td><td align="right" style="font-family: ${FONT}; white-space: nowrap; ${s}">${destra}</td></tr>`;
}

export function tabellaConto(righe: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${righe}</table>`;
}

export interface GuscioMail {
  lingua: string;
  /** <title>, di solito l'oggetto */
  titolo: string;
  /** Titolo grande in cima, es. "Hallo Rabea!" */
  saluto: string;
  sotto: string;
  corpo: string;
  /** Saluto finale, es. "Viel Erfolg beim Training!" */
  chiusura: string;
  /** Riga piccola in fondo: perché arriva questa mail */
  piede: string;
  /** Sorgente del logo: di base l'indirizzo sul sito; "cid:..." se allegato alla mail. */
  logo?: string;
}

export function guscioChiaro(g: GuscioMail): string {
  const logo = g.logo ?? LOGO_COLORE_URL;
  return `<!DOCTYPE html>
<html lang="${g.lingua}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${g.titolo}</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Kanit:ital,wght@1,700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: ${FONDO};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${FONDO};">
  <tr><td align="center" style="padding: 28px 12px 12px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width: 100%; max-width: 600px; background-color: #ffffff; border: 1px solid ${LINEA}; border-radius: 16px; overflow: hidden;">
      <tr><td style="height: 5px; line-height: 5px; font-size: 0; background-color: ${ROSSO}; background-image: ${SFUMATO};">&nbsp;</td></tr>
      <tr><td style="padding: 30px 36px 0 36px;">
        <a href="${MAIL_BASE_URL}" style="text-decoration: none;"><img src="${logo}" alt="FitPrimo" width="148" style="display: block; width: 148px; height: auto; border: 0;"></a>
      </td></tr>
      <tr><td style="padding: 30px 36px 6px 36px;">
        <h1 style="margin: 0 0 8px 0; font-family: ${FONT_TITOLO}; font-style: italic; font-weight: 700; font-size: 30px; line-height: 1.1; text-transform: uppercase; color: ${NERO};">${g.saluto}</h1>
        <p style="margin: 0 0 26px 0; font-family: ${FONT}; font-size: 16px; line-height: 1.5; color: ${GRIGIO};">${g.sotto}</p>
        ${g.corpo}
      </td></tr>
      <tr><td style="padding: 14px 36px 32px 36px;">
        <p style="margin: 0; padding-top: 22px; border-top: 1px solid ${LINEA}; font-family: ${FONT}; font-size: 15px; line-height: 1.6; color: ${TESTO};">
          ${g.chiusura}<br>
          <strong style="color: ${NERO};">Angelo</strong>, FitPrimo
        </p>
      </td></tr>
    </table>
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width: 100%; max-width: 600px;">
      <tr><td align="center" style="padding: 18px 24px 8px 24px; font-family: ${FONT}; font-size: 12px; line-height: 1.6; color: #a1a1aa;">
        <a href="${MAIL_BASE_URL}" style="color: ${GRIGIO}; text-decoration: none;">www.fitprimo.de</a>
        &nbsp;·&nbsp;
        <a href="${MAIL_BASE_URL}/impressum" style="color: ${GRIGIO}; text-decoration: none;">Impressum</a><br>
        ${g.piede}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}
