import { sendSpecialistOrNewsletter } from "../../site/assets/lead-submission.js";

/** Envio de contato ou newsletter do Seguro de Crédito. */
export type LeadDeliveryResult = { ok: true } | { ok: false; message: string };

export async function submitLead(
  payload: Record<string, unknown>,
): Promise<LeadDeliveryResult> {
  try {
    await sendSpecialistOrNewsletter(payload);
    return { ok: true };
  } catch {
    return { ok: false, message: "Não foi possível confirmar o envio. Tente de novo ou fale pelo WhatsApp." };
  }
}
