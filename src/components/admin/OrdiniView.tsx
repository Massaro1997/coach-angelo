"use client";

import { useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { Card, Badge, Stat, EmptyState } from "./ui";

interface Riga {
  name: string;
  variant?: string;
  price: number;
  quantity: number;
}

export interface Ordine {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string;
  items: Riga[];
  totalPrice: number;
  paypalOrderId: string | null;
  paypalStatus: string | null;
  stripeSessionId: string | null;
  consegnatoAt: string | null;
  createdAt: string;
  status: string;
}

const eur = (n: number) => `${n.toLocaleString("it-IT", { minimumFractionDigits: 2 })} €`;

const dataOra = (s: string) =>
  new Date(s).toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function statoTono(o: Ordine): { label: string; tone: string } {
  if (o.status === "completed" || o.paypalStatus === "COMPLETED")
    return { label: "pagato", tone: "green" };
  if (o.status === "cancelled") return { label: "annullato", tone: "red" };
  // dal 18/12/2026 l'ordine nasce quando il cliente va alla cassa Stripe:
  // "pending" vuol dire che non ha (ancora) pagato
  return { label: "non pagato", tone: "amber" };
}

const numero = (id: string) => `FP-${id.slice(-8).toUpperCase()}`;

function RimandaPdf({ id }: { id: string }) {
  const [stato, setStato] = useState<"" | "invio" | "ok" | "errore">("");
  async function rimanda() {
    setStato("invio");
    const r = await fetch(`/api/admin/ordini/${id}/pdf`, { method: "POST" }).catch(() => null);
    setStato(r?.ok ? "ok" : "errore");
  }
  return (
    <button
      type="button"
      onClick={rimanda}
      disabled={stato === "invio"}
      className="mt-1 text-[12px] font-[600] text-crm-blu hover:underline disabled:opacity-50"
    >
      {stato === "invio" ? "Invio…" : stato === "ok" ? "PDF rimandato" : stato === "errore" ? "Non partito, riprova" : "Rimanda il PDF"}
    </button>
  );
}

export default function OrdiniView() {
  const [ordini, setOrdini] = useState<Ordine[]>([]);
  const [caricando, setCaricando] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : []))
      .then(setOrdini)
      .finally(() => setCaricando(false));
  }, []);

  if (caricando) return <p className="py-10 text-[13px] text-crm-spento">Carico gli ordini…</p>;

  const pagati = ordini.filter((o) => o.status === "completed" || o.paypalStatus === "COMPLETED");
  const incassato = pagati.reduce((s, o) => s + (o.totalPrice || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <Stat label="Ordini" value={ordini.length} tone="ink" />
        <Stat label="Pagati" value={pagati.length} tone="green" />
        <Stat label="Incassato" value={eur(incassato)} tone="brand" />
      </div>

      {ordini.length === 0 ? (
        <Card>
          <EmptyState
            titolo="Nessun ordine ricevuto."
            testo="Qui compaiono le schede pronte comprate dal sito."
            icon={<Receipt className="h-8 w-8" />}
          />
        </Card>
      ) : (
        // l'elenco ordini di Shopify: una card sola, righe con filo
        <section className="crm-card p-2">
          {ordini.map((o) => {
            const st = statoTono(o);
            return (
              <div
                key={o.id}
                className="flex flex-wrap items-start gap-3 border-b border-crm-filo px-3 py-3 transition-colors last:border-b-0 hover:bg-crm-fondo"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-[650] text-crm-ink">
                      {o.firstName} {o.lastName}
                    </p>
                    <Badge tone={st.tone}>{st.label}</Badge>
                    {o.status === "completed" && (
                      <Badge tone={o.consegnatoAt ? "green" : "red"}>
                        {o.consegnatoAt ? "PDF inviato" : "PDF non inviato"}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 break-words text-[13px] text-crm-testo">{o.email}</p>
                  {(o.address || o.city) && (
                    <p className="mt-0.5 text-[12px] text-crm-tenue">
                      {[o.address, o.postalCode, o.city, o.country].filter(Boolean).join(", ")}
                    </p>
                  )}
                  <ul className="mt-2 space-y-0.5">
                    {(o.items || []).map((r, i) => (
                      <li key={i} className="text-[12px] text-crm-testo">
                        {r.quantity}× {r.name}
                        {r.variant ? ` (${r.variant})` : ""} — {eur(r.price)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[13px] font-[650] tabular-nums text-crm-ink">
                    {eur(o.totalPrice)}
                  </p>
                  <p className="mt-0.5 text-[12px] tabular-nums text-crm-spento">
                    {numero(o.id)} · {dataOra(o.createdAt)}
                  </p>
                  {o.status === "completed" && o.stripeSessionId && <RimandaPdf id={o.id} />}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
