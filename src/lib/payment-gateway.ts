import fs from 'node:fs/promises';
import path from 'node:path';

export interface PublicPaymentGatewayConfig {
  gatewayEnabled: boolean;
  provider: 'stripe' | 'telr' | 'ngenius' | 'paytabs';
  mode: 'test' | 'live';
  currency: string;
  enableOnlineCard: boolean;
  enablePayAtCentre: boolean;
  enableWhatsappLink: boolean;
  publicKey: string;
}

const DEFAULT_PUBLIC_CONFIG: PublicPaymentGatewayConfig = {
  gatewayEnabled: true,
  provider: 'stripe',
  mode: 'test',
  currency: 'AED',
  enableOnlineCard: process.env.NEXT_PUBLIC_ONLINE_PAYMENT === 'true',
  enablePayAtCentre: true,
  enableWhatsappLink: true,
  publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
};

function normalizeConfig(raw: Record<string, unknown>): PublicPaymentGatewayConfig {
  const providerVal = String(raw.provider ?? 'stripe');
  const provider = (
    ['stripe', 'telr', 'ngenius', 'paytabs'].includes(providerVal) ? providerVal : 'stripe'
  ) as PublicPaymentGatewayConfig['provider'];

  return {
    gatewayEnabled: raw.gatewayEnabled !== false,
    provider,
    mode: raw.mode === 'live' ? 'live' : 'test',
    currency: typeof raw.currency === 'string' && raw.currency ? raw.currency : 'AED',
    enableOnlineCard:
      typeof raw.enableOnlineCard === 'boolean'
        ? raw.enableOnlineCard
        : DEFAULT_PUBLIC_CONFIG.enableOnlineCard,
    enablePayAtCentre:
      typeof raw.enablePayAtCentre === 'boolean' ? raw.enablePayAtCentre : true,
    enableWhatsappLink:
      typeof raw.enableWhatsappLink === 'boolean' ? raw.enableWhatsappLink : true,
    publicKey: typeof raw.publicKey === 'string' ? raw.publicKey : '',
  };
}

/**
 * Reads the non-secret payment gate configuration from the local Admin Panel
 * CRM store (or remote CRM API when deployed separately).
 */
export async function getPublicPaymentConfig(): Promise<PublicPaymentGatewayConfig> {
  // 1. Direct local read when storefront and admin-panel share the workspace
  try {
    const dbPath = path.join(process.cwd(), 'admin-panel', '.data', 'crm-db.json');
    const raw = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(raw) as { paymentConfig?: Record<string, unknown> };
    if (parsed?.paymentConfig && typeof parsed.paymentConfig === 'object') {
      return normalizeConfig(parsed.paymentConfig);
    }
  } catch {
    // Fall through to remote CRM API lookup
  }

  // 2. Fallback to Admin Panel HTTP API when deployed separately
  const crmBase = (process.env.CRM_API_URL || '').replace(/\/$/, '');
  if (crmBase) {
    try {
      const res = await fetch(`${crmBase}/api/crm/public-payment-config`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) {
        const json = (await res.json()) as Record<string, unknown>;
        if ('gatewayEnabled' in json) {
          return normalizeConfig(json);
        }
      }
    } catch {
      // Ignore transient CRM connection issues
    }
  }

  return DEFAULT_PUBLIC_CONFIG;
}
