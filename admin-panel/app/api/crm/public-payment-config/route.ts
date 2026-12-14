import { NextResponse } from 'next/server';
import { getCrmDb, sanitizePaymentConfig } from '@/lib/crm-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await getCrmDb();
  const safe = sanitizePaymentConfig(db.paymentConfig);
  return NextResponse.json(
    {
      gatewayEnabled: safe.gatewayEnabled,
      provider: safe.provider,
      mode: safe.mode,
      currency: safe.currency,
      enableOnlineCard: safe.enableOnlineCard,
      enablePayAtCentre: safe.enablePayAtCentre,
      enableWhatsappLink: safe.enableWhatsappLink,
      publicKey: safe.publicKey,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
