"use client";

/*
  Ritorno dalla cassa Stripe (18/12/2026). La pagina chiede al server com'e'
  andata (/api/shop/conferma): il server lo chiede a Stripe e, se e' pagato,
  manda il PDF (una volta sola, anche se il webhook arriva insieme).
  Prima la pagina diceva "Zahlung abgeschlossen" a chiunque la aprisse e
  prometteva "ti contatto entro 24 ore", che per un PDF non vale.
*/

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

type Esito =
  | { stato: "carico" }
  | { stato: "pagato"; email: string; inviato: boolean; numero: string }
  | { stato: "in attesa" }
  | { stato: "non pagato" }
  | { stato: "sconosciuto" };

function Spinner() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-20 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
    </div>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const { clearCart } = useCart();
  const de = language === "de";
  const ordine = searchParams.get("ordine");
  const sessione = searchParams.get("session_id");
  const [esito, setEsito] = useState<Esito>({ stato: "carico" });

  useEffect(() => {
    if (!ordine || !sessione) {
      setEsito({ stato: "sconosciuto" });
      return;
    }
    let vivo = true;
    let tentativi = 0;
    const chiedi = async () => {
      tentativi += 1;
      const r = await fetch("/api/shop/conferma", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordine, sessione }),
      }).catch(() => null);
      const dati: Esito = r ? await r.json().catch(() => ({ stato: "in attesa" })) : { stato: "in attesa" };
      if (!vivo) return;
      // un pagamento appena fatto puo' metterci qualche secondo
      if (dati.stato === "in attesa" && tentativi < 4) {
        setTimeout(chiedi, 2500);
        return;
      }
      setEsito(dati);
    };
    chiedi();
    return () => {
      vivo = false;
    };
  }, [ordine, sessione]);

  useEffect(() => {
    if (esito.stato === "pagato") clearCart();
    // clearCart cambia a ogni render: basta l'esito
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esito.stato]);

  if (esito.stato === "carico") return <Spinner />;

  let titolo: string;
  let testo: string;
  let nota: string | null = null;
  let ok = false;

  if (esito.stato === "pagato") {
    ok = true;
    titolo = de ? "Danke für deinen Kauf!" : "Grazie per l'acquisto!";
    testo = esito.inviato
      ? de
        ? `Dein Trainingsplan ist per E-Mail an ${esito.email} unterwegs. Schau in ein paar Minuten auch im Spam-Ordner nach.`
        : `La scheda sta arrivando via email a ${esito.email}. Tra qualche minuto controlla anche nello spam.`
      : de
        ? `Die Zahlung ist angekommen. Die E-Mail mit dem Plan konnten wir gerade nicht senden: Angelo ist informiert und schickt ihn dir an ${esito.email}.`
        : `Il pagamento e' arrivato. La mail con la scheda non e' partita: Angelo e' avvisato e te la manda a ${esito.email}.`;
    nota = de ? `Bestellnummer: ${esito.numero}` : `Numero ordine: ${esito.numero}`;
  } else if (esito.stato === "in attesa") {
    titolo = de ? "Zahlung in Bearbeitung" : "Pagamento in corso";
    testo = de
      ? "Sobald die Zahlung bestätigt ist, kommt dein Trainingsplan per E-Mail. Du musst nichts weiter tun."
      : "Appena il pagamento e' confermato, la scheda arriva via email. Non devi fare altro.";
  } else if (esito.stato === "non pagato") {
    titolo = de ? "Zahlung nicht abgeschlossen" : "Pagamento non completato";
    testo = de
      ? "Es wurde nichts abgebucht. Dein Warenkorb ist noch da, du kannst es noch einmal versuchen."
      : "Non e' stato addebitato niente. Il carrello e' ancora qui, puoi riprovare.";
  } else {
    titolo = de ? "Bestellung nicht gefunden" : "Ordine non trovato";
    testo = de
      ? "Wenn du bezahlt hast und keine E-Mail bekommst, schreib Angelo über das Kontaktformular."
      : "Se hai pagato e non ti arriva la mail, scrivi ad Angelo dal modulo contatti.";
  }

  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="max-w-2xl mx-auto px-4 text-center">
        {ok && (
          <div className="w-20 h-20 mx-auto mb-8 border-2 border-gold rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        <h1 className="text-3xl md:text-4xl fp-titolo text-ink mb-4">{titolo}</h1>
        <p className="text-lg text-ink/70 mb-4">{testo}</p>
        {nota && <p className="text-sm text-ink/55 mb-8">{nota}</p>}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {esito.stato === "non pagato" ? (
            <Link href="/checkout" className="fp-btn">
              {de ? "Zurück zur Kasse" : "Torna alla cassa"}
            </Link>
          ) : (
            <Link href="/" className="fp-btn">
              {de ? "Zur Startseite" : "Torna alla home"}
            </Link>
          )}
          {esito.stato === "sconosciuto" && (
            <Link href="/contatti" className="fp-btn-linea">
              {de ? "Kontakt" : "Contatti"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <SuccessContent />
    </Suspense>
  );
}
