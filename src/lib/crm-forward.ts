import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Forwards Solari Sea Safari bookings and enquiries to the Solari Admin Panel CRM.
 * Uses CRM_API_URL (defaulting to Solari's dedicated port 3005) with the shared
 * webhook secret, and falls back to the local Solari CRM JSONL queue if offline.
 */
export async function forwardToCrm(kind: 'booking' | 'contact', payload: Record<string, unknown>) {
  const baseUrl = (process.env.CRM_API_URL || 'http://localhost:3005').replace(/\/$/, '');
  const secret = process.env.CRM_WEBHOOK_SECRET || '';
  const body = {
    ...payload,
    brand: 'solari-sea-safari-dubai',
    at: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${baseUrl}/api/crm/ingest/${kind}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(secret ? { 'x-crm-secret': secret } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return;
    console.error(`[CRM ${kind} forward returned HTTP ${res.status}]`);
  } catch (err) {
    console.error(`[CRM ${kind} forward failed]`, err);
  }

  // Fallback: write directly to Solari's local admin-panel data queue when running in same repo
  try {
    const dataDir = path.join(process.cwd(), 'admin-panel', '.data');
    const fileName = kind === 'booking' ? 'booking-requests.jsonl' : 'contact-requests.jsonl';
    await fs.mkdir(dataDir, { recursive: true });
    await fs.appendFile(path.join(dataDir, fileName), `${JSON.stringify(body)}\n`, 'utf8');
  } catch {
    // Non-fatal fallback
  }
}
