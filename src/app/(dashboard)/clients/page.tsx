import { Search } from "lucide-react";
import { ClientForm } from "@/components/forms/client-form";
import { ClientsList } from "@/components/clients/clients-list";
import { createClientRecord } from "@/app/(dashboard)/clients/actions";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/types/client";

type ClientsPageProps = {
  searchParams?: Promise<{
    q?: string;
  }>;
};

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const params = await searchParams;
  const search = params?.q?.trim() ?? "";
  const supabase = await createClient();

  let query = supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (search) {
    const escaped = search.replaceAll("%", "\\%").replaceAll("_", "\\_");
    query = query.or(`name.ilike.%${escaped}%,phone.ilike.%${escaped}%,email.ilike.%${escaped}%`);
  }

  const { data: clients, error } = await query.returns<Client[]>();

  return (
    <div className="ui-page">
      <div className="ui-page-header">
        <div>
          <p className="ui-eyebrow">Clientes</p>
          <h1 className="ui-title">Cadastro de clientes</h1>
          <p className="ui-description">
            Cadastre clientes e mantenha telefone, e-mail e endereco prontos para os proximos orcamentos.
          </p>
        </div>
        <form className="relative w-full lg:w-80">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            className="ui-input mt-0 py-2 pl-10"
            defaultValue={search}
            name="q"
            placeholder="Buscar por nome, telefone ou e-mail"
            type="search"
          />
        </form>
      </div>

      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Novo cliente</h2>
          <p className="mt-1 text-sm text-slate-600">
            Nome e pelo menos um contato sao obrigatorios.
          </p>
        </div>
        <ClientForm action={createClientRecord} submitLabel="Salvar cliente" />
      </section>

      {error ? (
        <p className="ui-alert-error">
          Nao foi possivel carregar os clientes.
        </p>
      ) : (
        <ClientsList clients={clients ?? []} />
      )}
    </div>
  );
}
