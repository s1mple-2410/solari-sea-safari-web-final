import dns from 'node:dns/promises';

/**
 * Checks whether an email domain has MX records (non-blocking if DNS is unreachable/times out).
 */
export async function checkEmailDomainMx(email: string): Promise<'valid' | 'invalid' | 'unknown'> {
  const atIdx = email.lastIndexOf('@');
  if (atIdx === -1) return 'invalid';
  const domain = email.slice(atIdx + 1).trim().toLowerCase();
  if (!domain) return 'invalid';

  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2500)),
    ]);
    return Array.isArray(records) && records.length > 0 ? 'valid' : 'invalid';
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOTFOUND' || code === 'ENODATA' || code === 'NXDOMAIN') {
      return 'invalid';
    }
    return 'unknown';
  }
}
