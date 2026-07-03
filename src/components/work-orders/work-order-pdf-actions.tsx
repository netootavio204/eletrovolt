import { Download, Eye, Mail, MessageCircle } from "lucide-react";
import { buildWorkOrderMailtoUrl } from "@/lib/share/email";
import { buildWorkOrderWhatsappUrl } from "@/lib/share/whatsapp";
import type { WorkOrderWithItems } from "@/types/quote";

type WorkOrderPdfActionsProps = {
  workOrder: WorkOrderWithItems;
};

export function WorkOrderPdfActions({ workOrder }: WorkOrderPdfActionsProps) {
  const pdfUrl = `/api/work-orders/${workOrder.id}/pdf`;
  const downloadUrl = `${pdfUrl}?download=1`;
  const whatsappUrl = buildWorkOrderWhatsappUrl({ client: workOrder.clients, workOrder });
  const mailtoUrl = buildWorkOrderMailtoUrl({ client: workOrder.clients, workOrder });

  return (
    <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <ActionLink href={pdfUrl} label="Visualizar PDF" target="_blank">
        <Eye size={16} aria-hidden="true" />
      </ActionLink>
      <ActionLink href={downloadUrl} label="Baixar PDF">
        <Download size={16} aria-hidden="true" />
      </ActionLink>
      <ActionLink href={whatsappUrl} label="WhatsApp" target="_blank">
        <MessageCircle size={16} aria-hidden="true" />
      </ActionLink>
      <ActionLink href={mailtoUrl} label="E-mail">
        <Mail size={16} aria-hidden="true" />
      </ActionLink>
    </div>
  );
}

function ActionLink({ children, href, label, target }: { children: React.ReactNode; href: string; label: string; target?: string }) {
  return (
    <a
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
      href={href}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {children}
      {label}
    </a>
  );
}
