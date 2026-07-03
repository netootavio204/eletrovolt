import { notFound } from "next/navigation";
import { QuoteForm } from "@/components/forms/quote-form";
import { QuotePdfActions } from "@/components/quotes/quote-pdf-actions";
import { ConvertQuoteButton } from "@/components/work-orders/convert-quote-button";
import { updateQuote, updateQuoteStatus } from "@/app/(dashboard)/quotes/actions";
import { createClient } from "@/lib/supabase/server";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatQuoteStatus } from "@/lib/formatters/document-status";
import type { Client } from "@/types/client";
import type { QuoteStatus, QuoteWithItems } from "@/types/quote";
import type { Service, ServiceCategory } from "@/types/service";

type QuoteDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ conversion_error?: string }>;
};

const statusOptions: QuoteStatus[] = ["draft", "sent", "under_review", "approved", "rejected", "cancelled"];

const conversionErrors: Record<string, string> = {
  not_found: "Orcamento nao encontrado para conversao.",
  not_approved: "Aprove o orcamento antes de converter em OS.",
  number: "Nao foi possivel gerar o numero da OS.",
  create: "Nao foi possivel criar a OS.",
  items: "Nao foi possivel copiar os itens para a OS."
};

export default async function QuoteDetailPage({ params, searchParams }: QuoteDetailPageProps) {
  const { id } = await params;
  const currentSearchParams = searchParams ? await searchParams : {};
  const supabase = await createClient();
  const { data: quoteData } = await supabase
    .from("quotes")
    .select("*, clients(id,name,phone,email), quote_items(*, service_categories(id,name), services(id,name))")
    .eq("id", id)
    .order("sort_order", { referencedTable: "quote_items", ascending: true })
    .maybeSingle();
  const quote = quoteData as QuoteWithItems | null;

  if (!quote) {
    notFound();
  }

  const { data: existingWorkOrder } = await supabase
    .from("work_orders")
    .select("id")
    .eq("quote_id", quote.id)
    .maybeSingle();

  const { data: clients } = await supabase.from("clients").select("*").order("name").returns<Client[]>();
  const { data: categories } = await supabase
    .from("service_categories")
    .select("*")
    .order("is_active", { ascending: false })
    .order("name")
    .returns<ServiceCategory[]>();
  const { data: services } = await supabase
    .from("services")
    .select("*, service_categories(id,name,is_active)")
    .order("is_active", { ascending: false })
    .order("name")
    .returns<Service[]>();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-orange">Detalhe do orcamento</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">{quote.quote_number} - {quote.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Cliente: {quote.clients?.name ?? "Cliente removido"} | Total: {formatCurrencyBRL(quote.total)}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <QuotePdfActions quote={quote} />
            <ConvertQuoteButton existingWorkOrderId={existingWorkOrder?.id ?? null} quote={quote} />
          </div>
          <form action={updateQuoteStatus} className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <input type="hidden" name="id" value={quote.id} />
            <label className="block text-sm font-medium text-slate-700">
              Status
              <select className="mt-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-blue-100" name="status" defaultValue={quote.status}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatQuoteStatus(status)}
                  </option>
                ))}
              </select>
            </label>
            <button className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100" type="submit">
              Alterar
            </button>
          </form>
        </div>
      </div>

      {currentSearchParams.conversion_error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {conversionErrors[currentSearchParams.conversion_error] ?? "Nao foi possivel converter o orcamento em OS."}
        </p>
      ) : null}

      <QuoteForm
        action={updateQuote}
        clients={clients ?? []}
        categories={categories ?? []}
        services={services ?? []}
        quote={quote}
        submitLabel="Salvar alteracoes"
      />
    </div>
  );
}
