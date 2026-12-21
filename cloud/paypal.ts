// Uriel Cloud Sync — PayPal webhook verification and event parsing.
// Signatures are checked with PayPal's own verify-webhook-signature API, so a
// forged POST to /webhook/paypal can never grant a Cloud Sync License.
import { normalizeEmail, type PaidPlan } from './accounts';

export interface PayPalEnv {
  PAYPAL_CLIENT_ID: string;
  PAYPAL_CLIENT_SECRET: string;
  PAYPAL_WEBHOOK_ID: string;
  PAYPAL_API_BASE?: string;
}

export interface PayPalEvent {
  id?: string;
  event_type?: string;
  resource?: { custom_id?: string; purchase_units?: Array<{ custom_id?: string }> };
}

export interface PaymentGrant {
  eventId: string;
  email: string;
  plan: PaidPlan;
}

const PAID_EVENTS = new Set(['PAYMENT.CAPTURE.COMPLETED', 'PAYMENT.SALE.COMPLETED', 'BILLING.SUBSCRIPTION.ACTIVATED']);
const PLANS = new Set<PaidPlan>(['monthly', 'annual', 'lifetime']);
const SIG_HEADERS = ['transmission-id', 'transmission-time', 'cert-url', 'auth-algo', 'transmission-sig'] as const;

export function apiBase(env: PayPalEnv): string {
  return env.PAYPAL_API_BASE?.trim() || 'https://api-m.paypal.com';
}

/** Calls PayPal to confirm the webhook was signed by PayPal for our webhook ID. */
export async function verifyPayPalSignature(req: Request, rawBody: string, env: PayPalEnv): Promise<boolean> {
  const headers = SIG_HEADERS.map((h) => req.headers.get(`paypal-${h}`));
  if (headers.some((h) => !h) || !env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET || !env.PAYPAL_WEBHOOK_ID) return false;
  const [transmissionId, transmissionTime, certUrl, authAlgo, transmissionSig] = headers as string[];
  try {
    const basic = btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`);
    const tokenRes = await fetch(`${apiBase(env)}/v1/oauth2/token`, {
      method: 'POST',
      headers: { authorization: `Basic ${basic}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=client_credentials',
    });
    if (!tokenRes.ok) return false;
    const { access_token: token } = (await tokenRes.json()) as { access_token?: string };
    if (!token) return false;
    const verifyRes = await fetch(`${apiBase(env)}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        transmission_id: transmissionId, transmission_time: transmissionTime, cert_url: certUrl,
        auth_algo: authAlgo, transmission_sig: transmissionSig, webhook_id: env.PAYPAL_WEBHOOK_ID,
        webhook_event: JSON.parse(rawBody) as unknown,
      }),
    });
    if (!verifyRes.ok) return false;
    const { verification_status: status } = (await verifyRes.json()) as { verification_status?: string };
    return status === 'SUCCESS';
  } catch {
    return false;
  }
}

/**
 * Extracts the grant from a verified event. Checkout must set custom_id to
 * `<plan>:<email>` (for example `annual:me@example.com`).
 */
export function parsePaymentGrant(event: PayPalEvent): PaymentGrant | null {
  if (!event.id || !event.event_type || !PAID_EVENTS.has(event.event_type)) return null;
  const customId = event.resource?.custom_id ?? event.resource?.purchase_units?.[0]?.custom_id ?? '';
  const sep = customId.indexOf(':');
  const plan = customId.slice(0, sep) as PaidPlan;
  const email = normalizeEmail(customId.slice(sep + 1));
  if (sep < 1 || !PLANS.has(plan) || !email) return null;
  return { eventId: event.id, email, plan };
}
