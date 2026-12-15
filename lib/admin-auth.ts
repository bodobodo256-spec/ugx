/**
 * Admin authentication utilities.
 * Centralizes the admin passkey retrieval across all admin routes and
 * server actions. Fails closed: if ADMIN_PASSKEY is not configured,
 * admin access is denied everywhere (no hardcoded fallback).
 */
export function getAdminPasskey(): string {
  return process.env.ADMIN_PASSKEY || '';
}

export function verifyAdminPasskey(passkey: string | null | undefined): boolean {
  const expected = getAdminPasskey();
  if (!expected || !passkey || typeof passkey !== 'string') return false;
  const a = Buffer.from(passkey.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  // timing-safe comparison
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/**
 * Server-side admin guard for server actions (which run on the server and
 * can read the httpOnly auth cookie set by /api/admin/auth). Returns true
 * when the current request is an authenticated admin.
 */
export async function isAdminRequest(): Promise<boolean> {
  const { cookies } = await import('next/headers');
  const store = await cookies();
  return verifyAdminPasskey(store.get('ug_admin_passkey')?.value);
}

/** Standard error returned by admin actions when unauthenticated. */
export const ADMIN_UNAUTHORIZED = { success: false as const, error: 'Unauthorized: admin passkey required.' };
