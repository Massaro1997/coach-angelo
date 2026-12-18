// Negozio delle schede pronte (Trainingspläne als PDF), rifatto il 18/12/2026.
//
// Com'era prima: il browser pagava con PayPal e poi diceva al server "pagato"
// (POST /api/orders con paypalStatus "COMPLETED"); il server ci credeva e
// mandava il PDF. Prezzo e stato arrivavano dal browser: chiunque poteva
// farsi mandare la scheda senza pagare, o pagarla un centesimo. In piu' il PDF
// stava in public/ e si scaricava gratis.
//
// Come funziona ora:
// 1. apriCassa: il server prende i prezzi dal listino (src/lib/schede-pronte.ts),
//    salva l'ordine "pending" e apre una cassa Stripe con quegli importi.
// 2. Il cliente paga su Stripe.
// 3. consegnaOrdine: la chiamano il webhook Stripe e la pagina di ritorno
//    (quella che arriva prima). Chiede a Stripe se la sessione e' pagata e
//    se l'importo torna, poi manda il PDF. L'ordine passa da "pending" a
//    "completed" con un update condizionato: se arrivano tutte e due
//    insieme, la mail parte una volta sola.

import fs from "fs/promises";
import path from "path";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe, SITE } from "@/lib/stripe";
import { resend, FROM_EMAIL, OWNER_EMAIL, NOTIFY_EMAILS } from "@/lib/resend";
import { gmailTransport, GMAIL_FROM } from "@/lib/gmail";
import { schedaDa, inVendita, euro, type Lingua } from "@/lib/schede-pronte";
import {
  schedaProntaEmail,
  schedaProntaText,
  schedaProntaOggetto,
  schedaVendutaAvviso,
} from "@/lib/email-templates";

// Stesso indirizzo verificato su Resend (info@angelocoach.com), col marchio
// del sito come nome, come la conferma del modulo contatti.
const FROM_NEGOZIO = FROM_EMAIL.replace(/^[^<]*</, "FitPrimo <");

// Fuori da public/: si legge solo dal server. next.config.ts la include
// nelle funzioni che mandano il PDF (outputFileTracingIncludes).
const CARTELLA_PDF = path.join(process.cwd(), "schede-pronte");

export interface RigaOrdine {
  id: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
}

export class ErroreNegozio extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

export function numeroOrdine(id: string): string {
  return `FP-${id.slice(-8).toUpperCase()}`;
}

function linguaDa(v: string | null | undefined): Lingua {
  return v === "it" ? "it" : "de";
}

/** Salva l'ordine e apre la cassa Stripe. Restituisce l'indirizzo della cassa. */
export async function apriCassa(input: {
  nome: string;
  cognome: string;
  email: string;
  lingua: Lingua;
  prodotti: string[];
}): Promise<string> {
  const stripe = getStripe();
  if (!stripe) throw new ErroreNegozio("Kasse nicht verfügbar", 503);

  const ids = [...new Set(input.prodotti)].slice(0, 10);
  const schede = ids.map(schedaDa);
  if (!schede.length || schede.some((s) => !inVendita(s))) {
    throw new ErroreNegozio("Dieser Trainingsplan ist noch nicht erhältlich", 409);
  }
  const inCassa = schede.filter(inVendita);
  const lingua = input.lingua;

  const righe: RigaOrdine[] = inCassa.map((s) => ({
    id: s.id,
    name: s.nome[lingua],
    variant: s.livello[lingua],
    price: s.prezzo,
    quantity: 1,
  }));
  const totale = Math.round(righe.reduce((t, r) => t + r.price, 0) * 100) / 100;

  const ordine = await prisma.order.create({
    data: {
      firstName: input.nome,
      lastName: input.cognome,
      email: input.email,
      items: righe as unknown as object,
      totalPrice: totale,
      status: "pending",
      lingua,
    },
  });

  const sess = await stripe.checkout.sessions.create({
    mode: "payment",
    submit_type: "pay",
    locale: lingua,
    customer_email: input.email,
    client_reference_id: ordine.id,
    line_items: inCassa.map((s) => ({
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: Math.round(s.prezzo * 100),
        product_data: { name: `${s.nome[lingua]} (PDF)` },
      },
    })),
    metadata: {
      tipo: "scheda-pronta",
      ordineId: ordine.id,
      // prova del consenso dato in cassa (Widerruf, § 356 Abs. 5 BGB)
      consensoRecesso: new Date().toISOString(),
    },
    payment_intent_data: {
      description: `FitPrimo ${numeroOrdine(ordine.id)}`,
      metadata: { ordineId: ordine.id },
    },
    success_url: `${SITE}/checkout/success?ordine=${ordine.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE}/checkout?annullato=1`,
  });

  await prisma.order.update({
    where: { id: ordine.id },
    data: { stripeSessionId: sess.id },
  });

  if (!sess.url) throw new ErroreNegozio("Kasse nicht verfügbar", 502);
  return sess.url;
}

function pagata(sess: Stripe.Checkout.Session): boolean {
  return sess.payment_status === "paid" || sess.payment_status === "no_payment_required";
}

/** Manda al cliente la mail con i PDF dell'ordine. Lancia se non parte. */
async function mandaPdf(ordine: {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  items: unknown;
  totalPrice: number;
  lingua: string | null;
  createdAt: Date;
}) {
  const righe = (ordine.items as RigaOrdine[]) || [];
  const allegati = await Promise.all(
    righe.map(async (r) => {
      const s = schedaDa(r.id);
      if (!s?.file) throw new Error(`PDF mancante per ${r.id}`);
      return { filename: s.allegato, content: await fs.readFile(path.join(CARTELLA_PDF, s.file)) };
    })
  );
  const dati = {
    lingua: linguaDa(ordine.lingua),
    nome: ordine.firstName,
    numero: numeroOrdine(ordine.id),
    data: ordine.createdAt,
    righe: righe.map((r) => ({ nome: r.name, prezzo: r.price })),
    totale: ordine.totalPrice,
  };
  const { error } = await resend.emails.send({
    from: FROM_NEGOZIO,
    to: ordine.email,
    replyTo: OWNER_EMAIL,
    subject: schedaProntaOggetto(dati),
    html: schedaProntaEmail(dati),
    text: schedaProntaText(dati),
    attachments: allegati,
  });
  if (error) throw new Error(`Resend ${error.name}: ${error.message}`);
  await prisma.order.update({ where: { id: ordine.id }, data: { consegnatoAt: new Date() } });
}

/**
 * Sessione Stripe pagata: chiude l'ordine e manda il PDF. Idempotente: se
 * l'ordine e' gia' chiuso non fa niente e restituisce null.
 */
export async function consegnaOrdine(ordineId: string, sess: Stripe.Checkout.Session) {
  if (sess.metadata?.ordineId !== ordineId || !pagata(sess)) return null;

  const ordine = await prisma.order.findUnique({ where: { id: ordineId } });
  if (!ordine || ordine.status !== "pending") return null;
  if (ordine.stripeSessionId && ordine.stripeSessionId !== sess.id) return null;
  // l'importo pagato deve essere quello dell'ordine
  if (sess.currency !== "eur" || sess.amount_total !== Math.round(ordine.totalPrice * 100)) {
    console.error(
      `Ordine ${ordineId}: importo Stripe ${sess.amount_total} ${sess.currency} diverso da ${ordine.totalPrice} EUR`
    );
    return null;
  }

  // il "lucchetto": solo chi porta l'ordine da pending a completed manda la mail
  const presa = await prisma.order.updateMany({
    where: { id: ordineId, status: "pending" },
    data: { status: "completed", stripeSessionId: sess.id },
  });
  if (presa.count === 0) return null;

  let inviato = false;
  let errore: string | null = null;
  try {
    await mandaPdf(ordine);
    inviato = true;
  } catch (e) {
    errore = (e as Error).message;
    console.error(`Ordine ${ordineId} pagato, ma il PDF non e' partito:`, e);
  }

  const righe = (ordine.items as unknown as RigaOrdine[]) || [];
  try {
    await gmailTransport.sendMail({
      from: GMAIL_FROM,
      to: NOTIFY_EMAILS,
      subject: `💰 Scheda pronta venduta: ${euro(ordine.totalPrice)} (${numeroOrdine(ordine.id)})${inviato ? "" : " ⚠️ PDF NON INVIATO"}`,
      html: schedaVendutaAvviso({
        nome: `${ordine.firstName} ${ordine.lastName}`,
        email: ordine.email,
        numero: numeroOrdine(ordine.id),
        righe: righe.map((r) => ({ nome: r.name, prezzo: r.price })),
        totale: ordine.totalPrice,
        pdfInviato: inviato,
        errore,
      }),
    });
  } catch (e) {
    console.error(`Ordine ${ordineId}: avviso interno non partito:`, e);
  }

  return { inviato };
}

export type EsitoOrdine =
  | { stato: "pagato"; email: string; inviato: boolean; numero: string }
  | { stato: "in attesa" }
  | { stato: "non pagato" }
  | { stato: "sconosciuto" };

/**
 * Ritorno del cliente dalla cassa: chiede a Stripe com'e' andata, cosi' il
 * PDF parte anche se il webhook tarda. Serve l'id dell'ordine E quello della
 * sessione: li ha solo chi ha pagato.
 */
export async function verificaOrdine(ordineId: string, sessionId: string): Promise<EsitoOrdine> {
  const ordine = await prisma.order.findUnique({ where: { id: ordineId } });
  if (!ordine || !ordine.stripeSessionId || ordine.stripeSessionId !== sessionId) {
    return { stato: "sconosciuto" };
  }

  if (ordine.status === "pending") {
    const stripe = getStripe();
    if (!stripe) return { stato: "in attesa" };
    const sess = await stripe.checkout.sessions.retrieve(sessionId);
    if (pagata(sess)) {
      await consegnaOrdine(ordine.id, sess);
    } else {
      return sess.status === "complete" ? { stato: "in attesa" } : { stato: "non pagato" };
    }
  }

  const ora = await prisma.order.findUnique({ where: { id: ordineId } });
  if (!ora || ora.status !== "completed") return { stato: "in attesa" };
  return {
    stato: "pagato",
    email: ora.email,
    inviato: !!ora.consegnatoAt,
    numero: numeroOrdine(ora.id),
  };
}

/** Dall'admin: rimanda il PDF di un ordine pagato (mail persa, PDF non partito). */
export async function rimandaPdf(ordineId: string) {
  const ordine = await prisma.order.findUnique({ where: { id: ordineId } });
  if (!ordine) throw new ErroreNegozio("Ordine non trovato", 404);
  if (ordine.status !== "completed") throw new ErroreNegozio("L'ordine non risulta pagato", 409);
  await mandaPdf(ordine);
}
