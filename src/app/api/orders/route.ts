import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

// Elenco ordini per l'admin (scheda Ordini).
//
// 18/12/2026: tolto il POST. Era la vecchia cassa PayPal: il browser diceva
// "pagato" e il server salvava l'ordine e mandava il PDF senza chiedere a
// PayPal se era vero. Mandava anche la mail "ordine confermato" a qualsiasi
// indirizzo scritto nella richiesta. Ora gli ordini nascono in
// /api/shop/checkout e il PDF parte solo dopo il pagamento verificato su
// Stripe (src/lib/negozio.ts).

export async function GET() {
  // Questa rotta espone dati personali: solo admin autenticato.
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Errore recupero ordini:", error);
    return NextResponse.json(
      { error: "Errore durante il recupero" },
      { status: 500 }
    );
  }
}
