import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { convertQuoteToWorkOrderAction } from "@/app/(dashboard)/work-orders/actions";
import type { QuoteWithItems } from "@/types/quote";

type ConvertQuoteButtonProps = {
  existingWorkOrderId?: string | null;
  quote: QuoteWithItems;
};

export function ConvertQuoteButton({ existingWorkOrderId, quote }: ConvertQuoteButtonProps) {
  if (existingWorkOrderId) {
    return (
      <Link className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-blue px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700" href={`/work-orders/${existingWorkOrderId}`}>
        <ClipboardCheck size={16} aria-hidden="true" />
        Abrir OS existente
      </Link>
    );
  }

  if (quote.status !== "approved") {
    return (
      <span className="inline-flex items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-500">
        Aprove o orcamento para converter em OS
      </span>
    );
  }

  return (
    <form action={convertQuoteToWorkOrderAction}>
      <input type="hidden" name="quote_id" value={quote.id} />
      <button className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-blue px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700" type="submit">
        <ClipboardCheck size={16} aria-hidden="true" />
        Converter em OS
      </button>
    </form>
  );
}
