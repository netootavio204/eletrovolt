import type { Client } from "@/types/client";
import type { Quote, WorkOrder } from "@/types/quote";

export function buildQuoteMailtoUrl({ client, quote }: { client?: Pick<Client, "email"> | null; quote: Pick<Quote, "quote_number" | "title"> }) {
  const subject = `Orcamento de Servicos de Pintura - ${quote.quote_number}`;
  const body = [
    "Ola, segue o orcamento referente ao servico solicitado.",
    "",
    `Orcamento: ${quote.quote_number}`,
    `Titulo: ${quote.title}`,
    "",
    "Fico a disposicao para duvidas.",
    "",
    "Atenciosamente."
  ].join("\n");

  return `mailto:${client?.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWorkOrderMailtoUrl({ client, workOrder }: { client?: Pick<Client, "email"> | null; workOrder: Pick<WorkOrder, "work_order_number" | "title"> }) {
  const subject = `Ordem de Servico - ${workOrder.work_order_number}`;
  const body = [
    "Ola, segue a ordem de servico referente ao servico combinado.",
    "",
    `OS: ${workOrder.work_order_number}`,
    `Titulo: ${workOrder.title}`,
    "",
    "Fico a disposicao para duvidas.",
    "",
    "Atenciosamente."
  ].join("\n");

  return `mailto:${client?.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
