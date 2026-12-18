"use client";

/*
  Cassa delle schede pronte, rifatta il 18/12/2026.

  Prima: bottone PayPal nel browser, poi il browser diceva al server "pagato"
  e il server mandava il PDF. Prezzo e stato venivano dal browser.
  Ora: il modulo manda nome, email e consensi a /api/shop/checkout; il server
  prende i prezzi dal listino (src/lib/schede-pronte.ts) e apre la cassa
  Stripe. Il PDF parte solo quando Stripe conferma il pagamento.

  Cambiato anche:
  - niente "MwSt. enthalten": Angelo e' Kleinunternehmer (§ 19 UStG), e il
    conto era pure sbagliato (25 x 0,19 invece di 25 / 1,19 x 0,19);
  - niente telefono e indirizzo: per un PDF via mail non servono (DSGVO);
  - terza casella obbligatoria: consenso a ricevere il PDF subito, con cui
    il recesso decade (§ 356 Abs. 5 BGB);
  - bottone "Zahlungspflichtig bestellen" (§ 312j Abs. 3 BGB);
  - tolta la "Geld-zurück-Garantie": con il recesso che decade non vale.
*/

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { schedaDa, inVendita, euro } from "@/lib/schede-pronte";

const campo =
  "w-full px-4 py-3 rounded-md bg-elevated border border-line text-ink focus:border-gold outline-none transition-colors";

export default function Checkout() {
  const { items, removeItem } = useCart();
  const { language } = useLanguage();
  const de = language === "de";
  const lingua = de ? "de" : "it";

  const [form, setForm] = useState({
    nome: "",
    cognome: "",
    email: "",
    agb: false,
    privacy: false,
    recesso: false,
  });
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [annullato, setAnnullato] = useState(false);

  // Il carrello sta nel browser: una scheda che non e' (piu') in vendita esce.
  const schede = items.map((i) => schedaDa(i.id)).filter(inVendita);
  const totale = schede.reduce((t, s) => t + s.prezzo, 0);

  useEffect(() => {
    items.filter((i) => !inVendita(schedaDa(i.id))).forEach((i) => removeItem(i.id));
  }, [items, removeItem]);

  useEffect(() => {
    setAnnullato(new URLSearchParams(window.location.search).get("annullato") === "1");
  }, []);

  const t = {
    titolo: de ? "Kasse" : "Cassa",
    dati: de ? "Deine Daten" : "I tuoi dati",
    riepilogo: de ? "Deine Bestellung" : "Il tuo ordine",
    nome: de ? "Vorname *" : "Nome *",
    cognome: de ? "Nachname *" : "Cognome *",
    email: de ? "E-Mail *" : "Email *",
    emailNota: de ? "An diese Adresse schicken wir dir den Plan als PDF." : "A questo indirizzo ti mandiamo la scheda in PDF.",
    agb1: de ? "Ich akzeptiere die " : "Accetto i ",
    agbLink: de ? "AGB" : "Termini e condizioni",
    privacy1: de ? "Ich habe die " : "Ho letto l'",
    privacyLink: de ? "Datenschutzerklärung" : "informativa privacy",
    privacy2: de ? " gelesen." : ".",
    recesso: de
      ? "Ich möchte den Plan sofort per E-Mail bekommen und stimme ausdrücklich zu, dass FitPrimo vor Ablauf der Widerrufsfrist mit der Ausführung des Vertrags beginnt. Mir ist bekannt, dass ich dadurch mein Widerrufsrecht verliere. "
      : "Voglio ricevere subito la scheda via email e acconsento espressamente che FitPrimo inizi l'esecuzione del contratto prima della fine del periodo di recesso. So che in questo modo perdo il diritto di recesso. ",
    recessoLink: de ? "Widerrufsbelehrung" : "Informativa sul recesso",
    totale: de ? "Gesamt" : "Totale",
    iva: de
      ? "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet."
      : "Nessuna IVA: piccola impresa ai sensi del § 19 UStG tedesco.",
    bottone: de ? "Zahlungspflichtig bestellen" : "Ordine con obbligo di pagamento",
    attendi: de ? "Einen Moment…" : "Un momento…",
    nota: de
      ? "Du zahlst sicher über Stripe, mit Karte oder einer anderen angebotenen Zahlungsart. Gleich nach der Zahlung kommt der Plan per E-Mail."
      : "Paghi in sicurezza tramite Stripe, con carta o un altro metodo proposto. Subito dopo il pagamento la scheda arriva via email.",
    manca: de
      ? "Bitte Vorname, Nachname und E-Mail ausfüllen und alle drei Häkchen setzen."
      : "Compila nome, cognome ed email e spunta tutte e tre le caselle.",
    annullato: de
      ? "Die Zahlung wurde abgebrochen. Dein Warenkorb ist noch da."
      : "Il pagamento e' stato annullato. Il carrello e' ancora qui.",
    errore: de
      ? "Die Kasse ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal."
      : "La cassa non risponde. Riprova tra poco.",
    vuoto: de ? "Dein Warenkorb ist leer" : "Il tuo carrello è vuoto",
    vuotoTesto: de
      ? "Die fertigen Trainingspläne findest du bei den Leistungen."
      : "Le schede pronte le trovi nella pagina dei servizi.",
    vaiServizi: de ? "Zu den Trainingsplänen" : "Vai alle schede",
  };

  const valido =
    form.nome.trim() !== "" &&
    form.cognome.trim() !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) &&
    form.agb &&
    form.privacy &&
    form.recesso;

  const cambia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrore(null);
  };

  async function ordina(e: React.FormEvent) {
    e.preventDefault();
    if (!valido || invio || !schede.length) return;
    setInvio(true);
    setErrore(null);
    try {
      const r = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome,
          cognome: form.cognome,
          email: form.email,
          lingua,
          prodotti: schede.map((s) => s.id),
          consensi: { agb: form.agb, privacy: form.privacy, recesso: form.recesso },
        }),
      });
      const dati = await r.json().catch(() => ({}));
      if (!r.ok || !dati.url) throw new Error(dati.error || "cassa");
      window.location.href = dati.url;
    } catch {
      setErrore(t.errore);
      setInvio(false);
    }
  }

  if (schede.length === 0) {
    return (
      <div className="min-h-screen bg-background pt-32 pb-20">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="bg-surface border border-line rounded-lg p-12">
            <svg className="w-20 h-20 mx-auto text-ink/30 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h1 className="text-3xl fp-titolo text-ink mb-4">{t.vuoto}</h1>
            <p className="text-ink/70 mb-8">{t.vuotoTesto}</p>
            <Link href="/servizi" className="fp-btn">
              {t.vaiServizi}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl fp-titolo text-ink mb-8 text-center">{t.titolo}</h1>

        {annullato && (
          <p className="mx-auto mb-8 max-w-2xl rounded-md border border-line bg-surface p-4 text-center text-sm text-ink/70">
            {t.annullato}
          </p>
        )}

        <form onSubmit={ordina} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Dati */}
          <div className="bg-surface border border-line rounded-lg p-8">
            <h2 className="text-xl fp-titolo text-ink mb-6">{t.dati}</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="nome" className="block text-sm font-medium text-ink/80 mb-2">{t.nome}</label>
                  <input id="nome" type="text" name="nome" autoComplete="given-name" required maxLength={60} value={form.nome} onChange={cambia} className={campo} />
                </div>
                <div>
                  <label htmlFor="cognome" className="block text-sm font-medium text-ink/80 mb-2">{t.cognome}</label>
                  <input id="cognome" type="text" name="cognome" autoComplete="family-name" required maxLength={60} value={form.cognome} onChange={cambia} className={campo} />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-ink/80 mb-2">{t.email}</label>
                <input id="email" type="email" name="email" autoComplete="email" required maxLength={120} value={form.email} onChange={cambia} className={campo} />
                <p className="mt-2 text-xs text-ink/55">{t.emailNota}</p>
              </div>

              <div className="border-t border-line pt-6 space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" name="agb" checked={form.agb} onChange={cambia} className="mt-1 w-5 h-5 shrink-0 rounded border-line bg-elevated accent-[#e30613]" />
                  <span className="text-sm text-ink/70">
                    {t.agb1}
                    <Link href="/termini" target="_blank" className="text-gold hover:text-gold-soft">{t.agbLink}</Link> *
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" name="privacy" checked={form.privacy} onChange={cambia} className="mt-1 w-5 h-5 shrink-0 rounded border-line bg-elevated accent-[#e30613]" />
                  <span className="text-sm text-ink/70">
                    {t.privacy1}
                    <Link href="/privacy" target="_blank" className="text-gold hover:text-gold-soft">{t.privacyLink}</Link>
                    {t.privacy2} *
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" name="recesso" checked={form.recesso} onChange={cambia} className="mt-1 w-5 h-5 shrink-0 rounded border-line bg-elevated accent-[#e30613]" />
                  <span className="text-sm text-ink/70">
                    {t.recesso}
                    <Link href="/termini#widerruf" target="_blank" className="text-gold hover:text-gold-soft">{t.recessoLink}</Link> *
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Riepilogo */}
          <div>
            <div className="bg-surface border border-line rounded-lg p-8 lg:sticky lg:top-32">
              <h2 className="text-xl fp-titolo text-ink mb-6">{t.riepilogo}</h2>

              <div className="space-y-4 mb-6">
                {schede.map((s) => (
                  <div key={s.id} className="flex justify-between items-start pb-4 border-b border-line">
                    <div>
                      <h3 className="font-semibold text-ink">{s.nome[lingua]}</h3>
                      <p className="text-sm text-ink/60">PDF · {s.esperienza[lingua]}</p>
                    </div>
                    <p className="font-bold text-gold whitespace-nowrap">{euro(s.prezzo)}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-xl font-bold text-ink">
                <span>{t.totale}</span>
                <span className="text-gold">{euro(totale)}</span>
              </div>
              <p className="mt-2 mb-6 text-xs text-ink/55">{t.iva}</p>

              {errore && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">{errore}</p>}

              <button
                type="submit"
                disabled={!valido || invio}
                className="fp-btn w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {invio ? t.attendi : t.bottone}
              </button>

              {!valido && <p className="mt-3 text-center text-xs text-ink/55">{t.manca}</p>}

              <p className="mt-6 rounded-md bg-elevated p-4 text-sm text-ink/70">{t.nota}</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
