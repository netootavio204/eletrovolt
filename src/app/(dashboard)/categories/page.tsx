import { CategoryForm } from "@/components/forms/category-form";
import { CategoriesList } from "@/components/categories/categories-list";
import { createCategory } from "@/app/(dashboard)/categories/actions";
import { ensureDefaultServicesSeed } from "@/lib/services/default-seed";
import { createClient } from "@/lib/supabase/server";
import type { ServiceCategory } from "@/types/service";

export default async function CategoriesPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    await ensureDefaultServicesSeed(supabase, user.id);
  }

  const { data: categories, error } = await supabase
    .from("service_categories")
    .select("*")
    .order("is_active", { ascending: false })
    .order("name", { ascending: true })
    .returns<ServiceCategory[]>();

  return (
    <div className="ui-page">
      <div>
        <p className="ui-eyebrow">Categorias</p>
        <h1 className="ui-title">Categorias de servico</h1>
        <p className="ui-description">
          Organize os tipos de servico que entram na tabela de precos. Inative categorias sem apagar o historico.
        </p>
      </div>

      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Nova categoria</h2>
          <p className="mt-1 text-sm text-slate-600">Nome e status sao obrigatorios.</p>
        </div>
        <CategoryForm action={createCategory} submitLabel="Salvar categoria" />
      </section>

      {error ? (
        <p className="ui-alert-error">
          Nao foi possivel carregar as categorias.
        </p>
      ) : (
        <CategoriesList categories={categories ?? []} />
      )}
    </div>
  );
}
