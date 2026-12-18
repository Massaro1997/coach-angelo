-- Schede pronte pagate con Stripe (18/12/2026): sessione di checkout, lingua
-- del cliente e quando il PDF e' partito. Solo colonne nullable: gli ordini
-- esistenti (zero al 18/12) restano intatti.
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "stripeSessionId" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "lingua" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "consegnatoAt" TIMESTAMP(3);
