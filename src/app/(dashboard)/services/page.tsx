import { ServiceForm } from "@/components/forms/service-form";
import { ServicesList } from "@/components/services/services-list";
import { createService } from "@/app/(dashboard)/services/actions";
import { ensureDefaultServicesSeed } from "@/lib/services/default-seed";
import { createClient } from "@/lib/supabase/server";
import type { Service, ServiceCategory } from "@/types/service";

export default async function ServicesPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    await ensureDefaultServicesSeed(supabase, user.id);
  }

  const { data: categories, error: categoriesError } = await supabase
    .from("service_categories")
    .select("*")
    .order("is_active", { ascending: false })
    .order("name", { ascending: true })
    .returns<ServiceCategory[]>();

  const { data: services, error: servicesError } = await supabase
    .from("services")
    .select("*, service_categories(id,name,is_active)")
    .order("is_active", { ascending: false })
    .order("name", { ascending: true })
    .returns<Service[]>();

  return (
    <div className="ui-page">
      <div>
        <p className="ui-eyebrow">Servicos</p>
        <h1 className="ui-title">Tabela de precos</h1>
        <p className="ui-description">
          Cadastre servicos por categoria, tipo de cobranca, unidade e valor unitario. Servicos inativos ficam fora de novos orcamentos.
        </p>
      </div>

      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Novo servico</h2>
          <p className="mt-1 text-sm text-slate-600">Categoria, nome, tipo de cobranca e valor sao obrigatorios.</p>
        </div>
        <ServiceForm action={createService} categories={categories ?? []} submitLabel="Salvar servico" />
      </section>

      {categoriesError || servicesError ? (
        <p className="ui-alert-error">
          Nao foi possivel carregar os servicos.
        </p>
      ) : (
        <ServicesList categories={categories ?? []} services={services ?? []} />
      )}
    </div>
  );
}
