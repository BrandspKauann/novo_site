const hubEndpoint = 'https://gestao-sites-two.vercel.app/api/leads/formspree/seguro-credito';
const pending = new Map();

export async function sendCreditLead(formId, fields, request = fetch) {
  const signature = JSON.stringify(fields);
  let attempt = pending.get(formId);
  if (attempt?.signature !== signature) {
    attempt = { signature, id: crypto.randomUUID() };
    pending.set(formId, attempt);
  }

  const response = await request(hubEndpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ formId, submissionId: attempt.id, fields }),
  });
  if (!response.ok || (await response.json().catch(() => null))?.accepted !== true) {
    throw new Error('Envio não confirmado');
  }
  if (pending.get(formId) === attempt) pending.delete(formId);
  return true;
}

export async function sendSpecialistOrNewsletter(providerEndpoint, fields, request = fetch) {
  if (fields.interest === 'newsletter') {
    return request(providerEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
  }

  await sendCreditLead('contato_seguro_credito', fields, request);
  return Response.json({ accepted: true });
}
