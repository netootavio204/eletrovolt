import Link from "next/link";
import { FileText } from "lucide-react";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatDateBR } from "@/lib/formatters/date";
import { formatQuoteStatus } from "@/lib/formatters/document-status";
import type { Quote } from "@/types/quote";

type QuotesListProps = {
  quotes: Quote[];
};

export function QuotesList({ quotes }: QuotesListProps) {
  if (quotes.length === 0) {
    return (
      <div className="ui-empty">
        <FileText className="mx-auto text-slate-400" size={28} aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-slate-950">Nenhum orcamento encontrado</h2>
        <p className="mt-2 text-sm text-slate-600">Crie o primeiro orcamento para acompanhar valores, status e historico.</p>
      </div>
    );
  }

  return (
    <div className="ui-table-wrap">
      <div className="ui-table-scroll">
        <table className="ui-table">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Numero</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Titulo</th>
              <th className="px-4 py-3">Emissao</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-950">{quote.quote_number}</td>
                <td className="px-4 py-3 text-slate-700">{quote.clients?.name ?? "Cliente removido"}</td>
                <td className="px-4 py-3 text-slate-700">{quote.title}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateBR(quote.issue_date)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{formatQuoteStatus(quote.status)}</span>
                </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-950">{formatCurrencyBRL(quote.total)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link className="font-semibold text-brand-blue hover:text-blue-700" href={`/quotes/${quote.id}`}>
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
