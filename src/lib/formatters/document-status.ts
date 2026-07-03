import type { QuoteStatus, WorkOrderStatus } from "@/types/quote";

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  draft: "Rascunho",
  sent: "Enviado",
  under_review: "Em analise",
  approved: "Aprovado",
  rejected: "Recusado",
  cancelled: "Cancelado",
  converted: "Convertido em OS"
};

export const workOrderStatusLabels: Record<WorkOrderStatus, string> = {
  open: "Aberta",
  scheduled: "Agendada",
  in_progress: "Em execucao",
  paused: "Pausada",
  finished: "Finalizada",
  cancelled: "Cancelada"
};

export function formatQuoteStatus(status: QuoteStatus) {
  return quoteStatusLabels[status];
}

export function formatWorkOrderStatus(status: WorkOrderStatus) {
  return workOrderStatusLabels[status];
}
