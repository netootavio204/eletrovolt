import { QuoteForm } from "@/components/forms/quote-form";
import { createQuote } from "@/app/(dashboard)/quotes/actions";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/types/client";
import type { Service, ServiceCategory } from "@/types/service";

export default async function NewQuotePage() {
  const supabase = await createClient();
  const { data: clients } = await supabase.from("clients").select("*").order("name").returns<Client[]>();
  const { data: categories } = await supabase
    .from("service_categories")
    .select("*")
    .eq("is_active", true)
    .order("name")
    .returns<ServiceCategory[]>();
  const { data: services } = await supabase
    .from("services")
    .select("*, service_categories(id,name,is_active)")
    .eq("is_active", true)
    .order("name")
    .returns<Service[]>();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-orange">Novo orcamento</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">Criar orcamento</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Monte o orcamento com cliente, dados da obra, itens, desconto, acrescimo e status.
        </p>
      </div>

      {clients?.length === 0 ? (
        <p className="rounded-md border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-700">
          Cadastre pelo menos um cliente antes de criar orcamentos.
        </p>
      ) : null}

      <QuoteForm
        action={createQuote}
        clients={clients ?? []}
        categories={categories ?? []}
        services={services ?? []}
        submitLabel="Salvar rascunho"
      />
    </div>
  );
}
