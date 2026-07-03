import { PackageCheck } from "lucide-react";
import { ServiceForm } from "@/components/forms/service-form";
import { formatChargeType } from "@/lib/formatters/charge-type";
import { toggleServiceStatus, updateService } from "@/app/(dashboard)/services/actions";
import type { Service, ServiceCategory } from "@/types/service";

type ServicesListProps = {
  categories: ServiceCategory[];
  services: Service[];
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

export function ServicesList({ categories, services }: ServicesListProps) {
  if (services.length === 0) {
    return (
      <div className="ui-empty">
        <h2 className="text-base font-semibold text-slate-950">Nenhum servico encontrado</h2>
        <p className="mt-2 text-sm text-slate-600">
          Cadastre servicos e valores para usar nos orcamentos das proximas fases.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {services.map((service) => (
        <article className="ui-card" key={service.id}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-lg font-semibold text-slate-950">{service.name}</h2>
                <StatusBadge active={service.is_active} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                <span className="rounded-full bg-slate-100 px-2.5 py-1">
                  {service.service_categories?.name ?? "Sem categoria"}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
                  {formatChargeType(service.charge_type)}
                </span>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-orange-700">
                  {currencyFormatter.format(Number(service.unit_price))}
                  {service.unit_label ? ` / ${service.unit_label}` : ""}
                </span>
                {service.material_included ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    <PackageCheck size={14} aria-hidden="true" />
                    Material incluso
                  </span>
                ) : null}
              </div>
              {service.description ? (
                <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">{service.description}</p>
              ) : null}
              {service.notes ? (
                <p className="mt-2 text-sm text-slate-500">Obs.: {service.notes}</p>
              ) : null}
            </div>
            <form action={toggleServiceStatus}>
              <input type="hidden" name="id" value={service.id} />
              <input type="hidden" name="is_active" value={String(service.is_active)} />
              <button
                className="ui-button-secondary"
                type="submit"
              >
                {service.is_active ? "Inativar" : "Reativar"}
              </button>
            </form>
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer rounded-md py-2 text-sm font-semibold text-brand-blue hover:text-blue-700">
              Editar servico
            </summary>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <ServiceForm action={updateService} categories={categories} service={service} submitLabel="Salvar alteracoes" />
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
      {active ? "Ativo" : "Inativo"}
    </span>
  );
}
