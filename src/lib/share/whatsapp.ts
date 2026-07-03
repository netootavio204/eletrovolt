import type { Client } from "@/types/client";
import type { Quote, WorkOrder } from "@/types/quote";

function onlyDigits(value: string | null | undefined) {
  return (value ?? "").replace(/\D/g, "");
}

function normalizeBrazilPhone(phone: string | null | undefined) {
  const digits = onlyDigits(phone);

  if (!digits) {
    return "";
  }

  return digits.startsWith("55") ? digits : `55${digits}`;
}

export function buildQuoteWhatsappUrl({ client, quote }: { client?: Pick<Client, "phone"> | null; quote: Pick<Quote, "quote_number" | "title" | "total"> }) {
  const message = [
    `Ola, segue o orcamento ${quote.quote_number} referente ao servico de pintura solicitado.`,
    `Titulo: ${quote.title}.`,
    "Qualquer duvida estou a disposicao."
  ].join(" ");
  const phone = normalizeBrazilPhone(client?.phone);
  const target = phone ? `https://wa.me/${phone}` : "https://wa.me/";

  return `${target}?text=${encodeURIComponent(message)}`;
}

export function buildWorkOrderWhatsappUrl({ client, workOrder }: { client?: Pick<Client, "phone"> | null; workOrder: Pick<WorkOrder, "work_order_number" | "title"> }) {
  const message = [
    `Ola, segue a ordem de servico ${workOrder.work_order_number} referente ao servico combinado.`,
    `Titulo: ${workOrder.title}.`,
    "Qualquer duvida estou a disposicao."
  ].join(" ");
  const phone = normalizeBrazilPhone(client?.phone);
  const target = phone ? `https://wa.me/${phone}` : "https://wa.me/";

  return `${target}?text=${encodeURIComponent(message)}`;
}
