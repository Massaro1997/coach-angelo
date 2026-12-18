"use client";

/*
  AGB e Widerrufsbelehrung, rifatte il 18/12/2026 insieme alla cassa delle
  schede pronte.

  Cambiato rispetto a prima:
  - "Coach Angelo" diventa FitPrimo, con nome e indirizzo di chi vende
    (src/lib/anbieter.ts, gli stessi dell'Impressum);
  - nuova sezione sulle schede pronte in PDF: come si conclude il contratto,
    consegna per mail, prezzo senza USt (§ 19 UStG), testo del contratto;
  - Widerrufsbelehrung con il modulo tipo (Anlage 1 e 2 zu Art. 246a EGBGB)
    e la regola per i contenuti digitali (§ 356 Abs. 5 BGB). La cassa ci
    porta con /termini#widerruf;
  - responsabilita': il limite "al massimo l'importo pagato" non regge in AGB
    (§ 309 Nr. 7 BGB), ora c'e' la formula che regge;
  - foro di Colonia solo fra commercianti (§ 38 ZPO), legge tedesca senza
    togliere al consumatore le tutele del suo paese (Art. 6 Rom I);
  - la data di aggiornamento era la data di oggi a ogni visita: ora e' fissa.

  Fa fede il testo tedesco; l'italiano e' una traduzione di cortesia.
*/

import { useLanguage } from "@/context/LanguageContext";
import { ANBIETER } from "@/lib/anbieter";

const AGGIORNATO = "18.12.2026";

const VENDITORE = `${ANBIETER.name}, FitPrimo, ${ANBIETER.strasse}, ${ANBIETER.ort}`;

type Testo = { de: string; it: string };
type Sezione = { id?: string; titolo: Testo; paragrafi: Testo[] };

const SEZIONI: Sezione[] = [
  {
    titolo: { de: "1. Geltungsbereich und Anbieter", it: "1. Ambito e venditore" },
    paragrafi: [
      {
        de: `Diese Allgemeinen Geschäftsbedingungen gelten für alle Verträge, die über die Website www.fitprimo.de geschlossen werden. Anbieter ist ${VENDITORE} (im Folgenden „FitPrimo“).`,
        it: `Questi termini valgono per tutti i contratti conclusi sul sito www.fitprimo.de. Il venditore e' ${VENDITORE} (di seguito "FitPrimo").`,
      },
    ],
  },
  {
    titolo: { de: "2. Leistungen", it: "2. Servizi" },
    paragrafi: [
      {
        de: "FitPrimo bietet Personal Training, Online Coaching, individuelle Trainingspläne, fertige Trainingspläne als PDF und Ernährungspläne an. Die Leistungen werden vor Ort in Köln und Umgebung oder online erbracht. Für Coaching und Personal Training wird ein eigener Vertrag geschlossen.",
        it: "FitPrimo offre personal training, coaching online, schede personalizzate, schede pronte in PDF e piani alimentari. I servizi si svolgono a Colonia e dintorni oppure online. Per coaching e personal training si firma un contratto a parte.",
      },
    ],
  },
  {
    titolo: { de: "3. Fertige Trainingspläne (PDF)", it: "3. Schede pronte (PDF)" },
    paragrafi: [
      {
        de: "Die Darstellung der fertigen Trainingspläne auf der Website ist kein verbindliches Angebot. Mit dem Klick auf „Zahlungspflichtig bestellen“ gibst du ein verbindliches Angebot zum Kauf der Pläne im Warenkorb ab. Der Vertrag kommt zustande, sobald die Zahlung abgeschlossen ist.",
        it: "Le schede mostrate sul sito non sono un'offerta vincolante. Con il clic su \"Ordine con obbligo di pagamento\" fai un'offerta vincolante per le schede nel carrello. Il contratto si conclude quando il pagamento e' completato.",
      },
      {
        de: "Bezahlt wird über den Zahlungsdienst Stripe. Die angegebenen Preise sind Endpreise. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
        it: "Si paga tramite il servizio di pagamento Stripe. I prezzi indicati sono prezzi finali. Nessuna IVA: piccola impresa ai sensi del § 19 UStG tedesco.",
      },
      {
        de: "Der Plan wird als PDF an die bei der Bestellung angegebene E-Mail-Adresse geschickt, in der Regel wenige Minuten nach der Zahlung. Die E-Mail enthält alle Angaben zur Bestellung und dient als Kaufbeleg. Den Vertragstext speichert FitPrimo darüber hinaus nicht für dich zum Abruf. Vertragssprache ist Deutsch.",
        it: "La scheda viene mandata in PDF all'indirizzo email indicato nell'ordine, di solito pochi minuti dopo il pagamento. La mail contiene tutti i dati dell'ordine e vale come ricevuta. Oltre a questa mail FitPrimo non conserva il testo del contratto per te. La lingua del contratto e' il tedesco.",
      },
      {
        de: "Der Plan ist nur für deine persönliche Nutzung bestimmt. Weitergeben, verkaufen oder veröffentlichen ist nicht erlaubt.",
        it: "La scheda e' solo per uso personale. Non e' consentito passarla ad altri, venderla o pubblicarla.",
      },
    ],
  },
  {
    titolo: { de: "4. Gesundheit", it: "4. Salute" },
    paragrafi: [
      {
        de: "Vor Beginn eines Trainingsprogramms wird empfohlen, einen Arzt zu konsultieren, besonders bei Vorerkrankungen, Verletzungen oder Schwangerschaft.",
        it: "Prima di iniziare un programma di allenamento si consiglia di consultare un medico, soprattutto in caso di patologie, infortuni o gravidanza.",
      },
    ],
  },
  {
    titolo: { de: "5. Zahlungen und Erstattungen", it: "5. Pagamenti e rimborsi" },
    paragrafi: [
      {
        de: "Die Zahlung für Dienstleistungen muss im Voraus erfolgen. Für personalisierte Pakete gilt eine 14-tägige Geld-zurück-Garantie, sofern der Kunde nicht bereits mehr als 25% der Dienstleistung in Anspruch genommen hat. Für fertige Trainingspläne als PDF gilt diese Garantie nicht; dort gilt das gesetzliche Widerrufsrecht (Abschnitt 10).",
        it: "I servizi si pagano in anticipo. Per i percorsi personalizzati vale la garanzia \"soddisfatti o rimborsati\" entro 14 giorni dall'acquisto, se il cliente non ha gia' usato piu' del 25% del servizio. Per le schede pronte in PDF questa garanzia non vale: vale il diritto di recesso di legge (sezione 10).",
      },
    ],
  },
  {
    titolo: { de: "6. Geistiges Eigentum", it: "6. Proprietà intellettuale" },
    paragrafi: [
      {
        de: "Alle Inhalte dieser Website, einschließlich Texte, Bilder, Videos und Trainingspläne, sind urheberrechtlich geschützt. Vervielfältigung oder Verbreitung ohne schriftliche Genehmigung von FitPrimo ist nicht erlaubt.",
        it: "Tutti i contenuti del sito, compresi testi, immagini, video e schede, sono protetti dal diritto d'autore. Non e' consentito riprodurli o diffonderli senza autorizzazione scritta di FitPrimo.",
      },
    ],
  },
  {
    titolo: { de: "7. Haftung", it: "7. Responsabilità" },
    paragrafi: [
      {
        de: "FitPrimo haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung des Lebens, des Körpers oder der Gesundheit sowie nach dem Produkthaftungsgesetz. Bei leicht fahrlässiger Verletzung wesentlicher Vertragspflichten ist die Haftung auf den vertragstypischen, vorhersehbaren Schaden begrenzt. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen.",
        it: "FitPrimo risponde senza limiti per dolo e colpa grave, per danni alla vita, al corpo o alla salute e secondo la legge sulla responsabilita' da prodotto. Per la violazione per colpa lieve di obblighi contrattuali essenziali la responsabilita' e' limitata al danno tipico e prevedibile. Per il resto la responsabilita' per colpa lieve e' esclusa.",
      },
    ],
  },
  {
    titolo: { de: "8. Änderungen", it: "8. Modifiche" },
    paragrafi: [
      {
        de: "FitPrimo kann diese Bedingungen für die Zukunft ändern. Für bereits geschlossene Verträge gilt die Fassung, die beim Vertragsschluss gültig war.",
        it: "FitPrimo puo' modificare questi termini per il futuro. Per i contratti gia' conclusi vale la versione in vigore al momento della conclusione.",
      },
    ],
  },
  {
    titolo: { de: "9. Anwendbares Recht und Gerichtsstand", it: "9. Legge applicabile e foro" },
    paragrafi: [
      {
        de: "Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Bei Verbrauchern gilt diese Rechtswahl nur, soweit ihnen dadurch nicht der Schutz zwingender Vorschriften des Staates entzogen wird, in dem sie ihren gewöhnlichen Aufenthalt haben. Ist der Kunde Kaufmann, juristische Person des öffentlichen Rechts oder öffentlich-rechtliches Sondervermögen, ist Gerichtsstand Köln.",
        it: "Si applica la legge tedesca, esclusa la Convenzione di Vienna sulla vendita internazionale. Per i consumatori questa scelta vale solo se non toglie loro la tutela delle norme inderogabili del paese in cui vivono abitualmente. Se il cliente e' un commerciante o un ente pubblico, il foro e' Colonia.",
      },
    ],
  },
];

// Testo del modulo tipo (Anlage 1 zu Art. 246a EGBGB) con il "Sie" del
// modello, anche se il sito da' del "du": cambiare il modello fa perdere la
// presunzione che l'informativa sia giusta.
const WIDERRUF_DE: string[] = [
  "Widerrufsrecht",
  "Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.",
  `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${VENDITORE}, Telefon ${ANBIETER.telefon}, E-Mail ${ANBIETER.email}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.`,
  "Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.",
  "Folgen des Widerrufs",
  "Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.",
  "Erlöschen des Widerrufsrechts bei fertigen Trainingsplänen (PDF)",
  "Bei einem Vertrag über die Bereitstellung digitaler Inhalte, die sich nicht auf einem körperlichen Datenträger befinden, erlischt das Widerrufsrecht, wenn wir mit der Ausführung des Vertrags begonnen haben, nachdem Sie ausdrücklich zugestimmt haben, dass wir vor Ablauf der Widerrufsfrist mit der Ausführung beginnen, Sie Ihre Kenntnis davon bestätigt haben, dass Sie durch Ihre Zustimmung mit Beginn der Ausführung Ihr Widerrufsrecht verlieren, und wir Ihnen eine Bestätigung des Vertrags zur Verfügung gestellt haben. Diese Zustimmung geben Sie an der Kasse; der Plan wird Ihnen danach sofort per E-Mail geschickt.",
];

const WIDERRUF_IT: string[] = [
  "Diritto di recesso",
  "Hai il diritto di recedere da questo contratto entro quattordici giorni senza indicarne il motivo. Il periodo di recesso e' di quattordici giorni dal giorno della conclusione del contratto.",
  `Per esercitarlo devi informarci (${VENDITORE}, telefono ${ANBIETER.telefon}, email ${ANBIETER.email}) della tua decisione con una dichiarazione esplicita (per esempio una lettera per posta o una email). Puoi usare il modulo tipo qui sotto, ma non e' obbligatorio.`,
  "Per rispettare il termine basta mandare la comunicazione prima della scadenza del periodo di recesso.",
  "Effetti del recesso",
  "Se recedi da questo contratto ti rimborsiamo tutti i pagamenti ricevuti senza ritardo e al piu' tardi entro quattordici giorni dal giorno in cui ci arriva la comunicazione del recesso. Per il rimborso usiamo lo stesso mezzo di pagamento che hai usato tu, salvo diverso accordo esplicito; il rimborso non ti costa nulla.",
  "Quando il recesso decade per le schede pronte (PDF)",
  "Per un contratto di fornitura di contenuti digitali non su supporto materiale, il diritto di recesso decade quando abbiamo iniziato l'esecuzione del contratto dopo che hai acconsentito espressamente a farla iniziare prima della fine del periodo di recesso, hai confermato di sapere che con questo consenso perdi il diritto di recesso e ti abbiamo mandato la conferma del contratto. Questo consenso lo dai alla cassa; subito dopo la scheda ti arriva via email.",
];

const MODULO_DE = [
  "Muster-Widerrufsformular",
  "(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)",
  `An: ${VENDITORE}, E-Mail ${ANBIETER.email}`,
  "Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*) / die Erbringung der folgenden Dienstleistung (*)",
  "Bestellt am (*) / erhalten am (*)",
  "Name des/der Verbraucher(s)",
  "Anschrift des/der Verbraucher(s)",
  "Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)",
  "Datum",
  "(*) Unzutreffendes streichen.",
];

const MODULO_IT = [
  "Modulo tipo di recesso",
  "(Compila e rimanda questo modulo solo se vuoi recedere dal contratto.)",
  `A: ${VENDITORE}, email ${ANBIETER.email}`,
  "Con la presente io/noi (*) notifico/notifichiamo (*) il recesso dal mio/nostro (*) contratto di vendita dei seguenti beni (*) / di prestazione del seguente servizio (*)",
  "Ordinato il (*) / ricevuto il (*)",
  "Nome del/dei consumatore/i",
  "Indirizzo del/dei consumatore/i",
  "Firma del/dei consumatore/i (solo se il modulo e' inviato su carta)",
  "Data",
  "(*) Cancellare la voce che non interessa.",
];

// le righe che fanno da sottotitolo dentro la Widerrufsbelehrung
const SOTTOTITOLI = new Set([0, 4, 6]);

export default function Termini() {
  const { language } = useLanguage();
  const de = language === "de";
  const l = de ? "de" : "it";
  const widerruf = de ? WIDERRUF_DE : WIDERRUF_IT;
  const modulo = de ? MODULO_DE : MODULO_IT;

  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl fp-titolo text-ink mb-8">
          {de ? "Allgemeine " : "Termini e "}
          <span className="text-gold">{de ? "Geschäftsbedingungen" : "condizioni"}</span>
        </h1>

        <div className="prose prose-lg max-w-none">
          <p className="text-ink/70 mb-6">
            {de ? "Stand" : "Aggiornati al"}: {AGGIORNATO}
            {!de && " · Fa fede il testo tedesco."}
          </p>

          {SEZIONI.map((s) => (
            <section key={s.titolo.de} className="mb-8">
              <h2 className="text-xl font-bold text-ink mb-4">{s.titolo[l]}</h2>
              {s.paragrafi.map((p) => (
                <p key={p.de.slice(0, 40)} className="text-ink/70 mb-4">{p[l]}</p>
              ))}
            </section>
          ))}

          <section id="widerruf" className="mb-8 scroll-mt-32">
            <h2 className="text-xl font-bold text-ink mb-4">
              {de ? "10. Widerrufsbelehrung" : "10. Informativa sul diritto di recesso"}
            </h2>
            {widerruf.map((r, i) =>
              SOTTOTITOLI.has(i) ? (
                <h3 key={i} className="text-lg font-semibold text-ink mt-6 mb-3">{r}</h3>
              ) : (
                <p key={i} className="text-ink/70 mb-4">{r}</p>
              )
            )}
            <div className="mt-6 rounded-lg border border-line bg-surface p-6">
              <h3 className="text-lg font-semibold text-ink mb-3">{modulo[0]}</h3>
              {modulo.slice(1).map((r, i) => (
                <p key={i} className="text-ink/70 mb-2 text-base">{r}</p>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold text-ink mb-4">{de ? "11. Kontakt" : "11. Contatti"}</h2>
            <p className="text-ink/70 mb-4">
              {VENDITORE}
              <br />
              {de ? "Telefon" : "Telefono"}: {ANBIETER.telefon}
              <br />
              E-Mail: <a href={`mailto:${ANBIETER.email}`}>{ANBIETER.email}</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
