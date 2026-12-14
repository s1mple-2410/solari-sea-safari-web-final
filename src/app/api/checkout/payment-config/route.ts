import { NextResponse } from 'next/server';
import { getPublicPaymentConfig } from '@/lib/payment-gateway';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = await getPublicPaymentConfig();
  return NextResponse.json(config, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
