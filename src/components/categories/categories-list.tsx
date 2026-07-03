import { CategoryForm } from "@/components/forms/category-form";
import { toggleCategoryStatus, updateCategory } from "@/app/(dashboard)/categories/actions";
import type { ServiceCategory } from "@/types/service";

type CategoriesListProps = {
  categories: ServiceCategory[];
};

export function CategoriesList({ categories }: CategoriesListProps) {
  if (categories.length === 0) {
    return (
      <div className="ui-empty">
        <h2 className="text-base font-semibold text-slate-950">Nenhuma categoria encontrada</h2>
        <p className="mt-2 text-sm text-slate-600">
          Cadastre categorias para organizar sua tabela de servicos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {categories.map((category) => (
        <article className="ui-card" key={category.id}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-lg font-semibold text-slate-950">{category.name}</h2>
                <StatusBadge active={category.is_active} />
              </div>
              {category.description ? (
                <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">{category.description}</p>
              ) : null}
            </div>
            <form action={toggleCategoryStatus}>
              <input type="hidden" name="id" value={category.id} />
              <input type="hidden" name="is_active" value={String(category.is_active)} />
              <button
                className="ui-button-secondary"
                type="submit"
              >
                {category.is_active ? "Inativar" : "Reativar"}
              </button>
            </form>
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer rounded-md py-2 text-sm font-semibold text-brand-blue hover:text-blue-700">
              Editar categoria
            </summary>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <CategoryForm action={updateCategory} category={category} submitLabel="Salvar alteracoes" />
            </div>
          </details>
        </article>
      ))}
    </div>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
      {active ? "Ativa" : "Inativa"}
    </span>
  );
}
