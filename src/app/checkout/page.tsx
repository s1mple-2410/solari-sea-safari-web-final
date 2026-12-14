import CheckoutClient from '@/components/CheckoutClient';
import { getPublicPaymentConfig } from '@/lib/payment-gateway';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const initialPaymentConfig = await getPublicPaymentConfig();
  return <CheckoutClient initialPaymentConfig={initialPaymentConfig} />;
}
