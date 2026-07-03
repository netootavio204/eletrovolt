import Link from "next/link";
import { Plus } from "lucide-react";

import { QuotesList } from "@/components/quotes/quotes-list";
import { createClient } from "@/lib/supabase/server";
import type { Quote } from "@/types/quote";

export default async function QuotesPage() {
  const supabase = await createClient();
  const { data: quotes, error } = await supabase
    .from("quotes")
    .select("*, clients(id,name,phone,email)")
    .order("created_at", { ascending: false })
    .returns<Quote[]>();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-orange">Orcamentos</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Orcamentos</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Consulte rascunhos, status e valores dos orcamentos de pintura.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">

          <Link className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700" href="/quotes/new">
            <Plus size={16} aria-hidden="true" />
            Novo orcamento
          </Link>
        </div>
      </div>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Nao foi possivel carregar os orcamentos.
        </p>
      ) : (
        <QuotesList quotes={quotes ?? []} />
      )}
    </div>
  );
}
