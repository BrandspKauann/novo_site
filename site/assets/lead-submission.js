const hubEndpoint = 'https://gestao-sites-two.vercel.app/api/leads/forms/seguro-credito';
const pending = new Map();
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
const contextKey = 'hirayama:credito:origem';

export function leadAttribution(location, referrer, storage, now = Date.now()) {
  const fields = {};
  if (location?.pathname.startsWith('/')) {
    fields.page_path = location.pathname.slice(0, 500);
    const params = new URLSearchParams(location.search);
    for (const key of campaignKeys) {
      const value = params.get(key)?.trim();
      if (value) fields[key] = value.slice(0, 120);
    }
  }
  try {
    const url = new URL(referrer);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname !== location?.hostname) {
      fields.referrer_domain = url.hostname;
    }
  } catch {
    // A direct visit has no referring URL.
  }
  try {
    const previous = JSON.parse(storage?.getItem(contextKey) || 'null');
    const campaign = {};
    for (const key of [...campaignKeys, 'referrer_domain']) {
      const value = fields[key] ?? (previous?.expires > now ? previous[key] : undefined);
      if (typeof value === 'string' && value) campaign[key] = value;
    }
    if (Object.keys(campaign).length) {
      storage?.setItem(contextKey, JSON.stringify({ ...campaign, expires: now + 30 * 60 * 1000 }));
    }
    return { ...fields, ...campaign };
  } catch {
    return fields;
  }
}

function browserAttribution() {
  let storage;
  try { storage = globalThis.sessionStorage; } catch { /* Capture still works without storage. */ }
  return leadAttribution(globalThis.location, globalThis.document?.referrer, storage);
}

if (typeof window !== 'undefined') browserAttribution();

export async function sendCreditLead(formId, fields, request = fetch) {
  const lead = { ...fields, ...browserAttribution() };
  delete lead._subject;
  const signature = JSON.stringify(lead);
  let attempt = pending.get(formId);
  if (attempt?.signature !== signature) {
    attempt = { signature, id: crypto.randomUUID() };
    pending.set(formId, attempt);
  }

  const response = await request(hubEndpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ formId, submissionId: attempt.id, fields: lead }),
  });
  if (!response.ok || (await response.json().catch(() => null))?.accepted !== true) {
    globalThis.dispatchEvent?.(new CustomEvent('hirayama:receipt', { detail: 'error' }));
    throw new Error('Envio não confirmado');
  }
  globalThis.dispatchEvent?.(new CustomEvent('hirayama:receipt', { detail: 'ok' }));
  if (pending.get(formId) === attempt) pending.delete(formId);
  return true;
}

export async function sendSpecialistOrNewsletter(fields, request = fetch) {
  const formId = fields.interest === 'newsletter' ? 'newsletter_seguro_credito' : 'contato_seguro_credito';
  await sendCreditLead(formId, fields, request);
  return Response.json({ accepted: true });
}
