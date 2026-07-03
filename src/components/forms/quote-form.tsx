"use client";

import { Copy, Plus, Trash2 } from "lucide-react";
import { useActionState, useMemo, useState } from "react";
import { chargeTypeLabels, chargeTypeUnitLabels } from "@/lib/formatters/charge-type";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { calculateQuoteTotal } from "@/lib/calculations/quote-calculations";
import type { QuoteActionState } from "@/app/(dashboard)/quotes/actions";
import type { Client } from "@/types/client";
import type { ChargeType, Service, ServiceCategory } from "@/types/service";
import type { DiscountType, QuoteStatus, QuoteWithItems, SurchargeType } from "@/types/quote";

type QuoteFormProps = {
  action: (previousState: QuoteActionState, formData: FormData) => Promise<QuoteActionState>;
  clients: Client[];
  categories: ServiceCategory[];
  services: Service[];
  quote?: QuoteWithItems;
  submitLabel: string;
};

type DraftItem = {
  category_id: string;
  service_id: string;
  environment: string;
  description: string;
  charge_type: ChargeType;
  quantity: string;
  unit_price: string;
  total: string;
  material_included: boolean;
  notes: string;
};

const initialState: QuoteActionState = { ok: false, message: "" };
const quoteStatuses: QuoteStatus[] = ["draft", "sent", "under_review", "approved", "rejected", "cancelled"];
const chargeTypes = Object.keys(chargeTypeLabels) as ChargeType[];

const statusLabels: Record<QuoteStatus, string> = {
  draft: "Rascunho",
  sent: "Enviado",
  under_review: "Em analise",
  approved: "Aprovado",
  rejected: "Recusado",
  cancelled: "Cancelado",
  converted: "Convertido em OS"
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

function fieldValue(value: string | number | boolean | null | undefined) {
  return value === null || value === undefined ? "" : String(value);
}

function emptyItem(): DraftItem {
  return {
    category_id: "",
    service_id: "",
    environment: "",
    description: "",
    charge_type: "square_meter",
    quantity: "1",
    unit_price: "0",
    total: "0",
    material_included: false,
    notes: ""
  };
}

function quoteItemsToDraft(quote?: QuoteWithItems): DraftItem[] {
  if (!quote?.quote_items?.length) {
    return [emptyItem()];
  }

  return [...quote.quote_items]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => ({
      category_id: fieldValue(item.category_id),
      service_id: fieldValue(item.service_id),
      environment: fieldValue(item.environment),
      description: fieldValue(item.description),
      charge_type: item.charge_type,
      quantity: fieldValue(item.quantity),
      unit_price: fieldValue(item.unit_price),
      total: fieldValue(item.total),
      material_included: item.material_included,
      notes: fieldValue(item.notes)
    }));
}

function numberValue(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function QuoteForm({ action, clients, categories, services, quote, submitLabel }: QuoteFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [items, setItems] = useState<DraftItem[]>(() => quoteItemsToDraft(quote));
  const [discountType, setDiscountType] = useState<DiscountType | "">(quote?.discount_type ?? "");
  const [discountValue, setDiscountValue] = useState(fieldValue(quote?.discount_value ?? 0));
  const [surchargeType, setSurchargeType] = useState<SurchargeType | "">(quote?.surcharge_type ?? "");
  const [surchargeValue, setSurchargeValue] = useState(fieldValue(quote?.surcharge_value ?? 0));

  const totals = useMemo(
    () =>
      calculateQuoteTotal({
        items: items.map((item) => ({
          chargeType: item.charge_type,
          quantity: numberValue(item.quantity),
          unitPrice: numberValue(item.unit_price),
          manualTotal: numberValue(item.total)
        })),
        discountType: discountType || null,
        discountValue: numberValue(discountValue),
        surchargeType: surchargeType || null,
        surchargeValue: numberValue(surchargeValue)
      }),
    [discountType, discountValue, items, surchargeType, surchargeValue]
  );

  const itemsJson = JSON.stringify(
    items.map((item, index) => ({
      category_id: item.category_id || null,
      service_id: item.service_id || null,
      environment: item.environment,
      description: item.description,
      charge_type: item.charge_type,
      quantity: numberValue(item.quantity),
      unit_price: numberValue(item.unit_price),
      total: totals.itemsTotal[index] ?? 0,
      material_included: item.material_included,
      notes: item.notes,
      sort_order: index
    }))
  );

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  function applyService(index: number, serviceId: string) {
    const service = services.find((entry) => entry.id === serviceId);

    if (!service) {
      updateItem(index, { service_id: "", category_id: "" });
      return;
    }

    updateItem(index, {
      service_id: service.id,
      category_id: service.category_id ?? "",
      description: service.description || service.name,
      charge_type: service.charge_type,
      unit_price: fieldValue(service.unit_price),
      total: service.charge_type === "manual" ? fieldValue(service.unit_price) : fieldValue(numberValue(items[index].quantity) * Number(service.unit_price)),
      material_included: service.material_included
    });
  }

  function duplicateItem(index: number) {
    setItems((current) => {
      const copy = { ...current[index] };
      return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
    });
  }

  function removeItem(index: number) {
    setItems((current) => (current.length === 1 ? current : current.filter((_, itemIndex) => itemIndex !== index)));
  }

  return (
    <form action={formAction} className="space-y-6">
      {quote ? <input type="hidden" name="id" value={quote.id} /> : null}
      <input type="hidden" name="items_json" value={itemsJson} />
      <input type="hidden" name="subtotal" value={totals.subtotal} />
      <input type="hidden" name="discount_amount" value={totals.discountAmount} />
      <input type="hidden" name="surcharge_amount" value={totals.surchargeAmount} />
      <input type="hidden" name="total" value={totals.total} />

      <section className="ui-card">
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label="Cliente" name="client_id" defaultValue={quote?.client_id ?? ""} required>
            <option value="">Selecione</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </SelectField>
          <TextField label="Titulo" name="title" defaultValue={quote?.title ?? ""} required />
          <TextAreaField label="Descricao geral" name="description" defaultValue={quote?.description ?? ""} />
          <TextAreaField label="Endereco da obra" name="work_address" defaultValue={quote?.work_address ?? ""} />
          <TextField label="Data de emissao" name="issue_date" type="date" defaultValue={quote?.issue_date ?? today()} required />
          <TextField label="Validade" name="valid_until" type="date" defaultValue={quote?.valid_until ?? ""} />
          <TextField label="Inicio estimado" name="estimated_start_date" type="date" defaultValue={quote?.estimated_start_date ?? ""} />
          <TextField label="Prazo estimado" name="estimated_duration" defaultValue={quote?.estimated_duration ?? ""} placeholder="Ex.: 5 dias uteis" />
          <TextAreaField label="Condicoes de pagamento" name="payment_terms" defaultValue={quote?.payment_terms ?? ""} />
          <SelectField label="Status" name="status" defaultValue={quote?.status ?? "draft"}>
            {quoteStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </SelectField>
          <TextAreaField label="Observacoes para o cliente" name="client_notes" defaultValue={quote?.client_notes ?? ""} />
          <TextAreaField label="Observacoes internas" name="internal_notes" defaultValue={quote?.internal_notes ?? ""} />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Itens do orcamento</h2>
            <p className="mt-1 text-sm text-slate-600">Ao escolher um servico, os dados atuais sao copiados para o item.</p>
          </div>
          <button className="ui-button-primary w-full sm:w-auto" type="button" onClick={() => setItems((current) => [...current, emptyItem()])}>
            <Plus size={16} aria-hidden="true" />
            Adicionar item
          </button>
        </div>

        {items.map((item, index) => (
          <article className="ui-card" key={`${index}-${item.service_id}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-950">Item {index + 1}</h3>
              <div className="flex gap-2">
                <IconButton label="Duplicar item" onClick={() => duplicateItem(index)}>
                  <Copy size={16} aria-hidden="true" />
                </IconButton>
                <IconButton label="Remover item" onClick={() => removeItem(index)} disabled={items.length === 1}>
                  <Trash2 size={16} aria-hidden="true" />
                </IconButton>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <SelectField label="Categoria" value={item.category_id} onChange={(event) => updateItem(index, { category_id: event.target.value })}>
                <option value="">Selecione</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Servico" value={item.service_id} onChange={(event) => applyService(index, event.target.value)}>
                <option value="">Manual</option>
                {services
                  .filter((service) => !item.category_id || service.category_id === item.category_id)
                  .map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
              </SelectField>
              <TextField label="Ambiente/local" value={item.environment} onChange={(event) => updateItem(index, { environment: event.target.value })} />
              <TextAreaField className="lg:col-span-2" label="Descricao" value={item.description} onChange={(event) => updateItem(index, { description: event.target.value })} />
              <SelectField label="Tipo de cobranca" value={item.charge_type} onChange={(event) => updateItem(index, { charge_type: event.target.value as ChargeType })}>
                {chargeTypes.map((chargeType) => (
                  <option key={chargeType} value={chargeType}>
                    {chargeTypeLabels[chargeType]}
                  </option>
                ))}
              </SelectField>
              <TextField label={`Quantidade (${chargeTypeUnitLabels[item.charge_type]})`} min="0" step="0.01" type="number" value={item.quantity} onChange={(event) => updateItem(index, { quantity: event.target.value })} />
              <TextField label={item.charge_type === "manual" ? "Valor manual" : "Valor unitario"} min="0" step="0.01" type="number" value={item.charge_type === "manual" ? item.total : item.unit_price} onChange={(event) => updateItem(index, item.charge_type === "manual" ? { total: event.target.value, unit_price: event.target.value } : { unit_price: event.target.value })} />
              <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-xs font-medium uppercase text-slate-500">Total do item</span>
                <strong className="mt-1 block text-lg text-slate-950">{formatCurrencyBRL(totals.itemsTotal[index] ?? 0)}</strong>
              </div>
              <label className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
                <input className="h-4 w-4 rounded border-slate-300 text-brand-blue" type="checkbox" checked={item.material_included} onChange={(event) => updateItem(index, { material_included: event.target.checked })} />
                Material incluso
              </label>
              <TextAreaField className="lg:col-span-2" label="Observacoes" value={item.notes} onChange={(event) => updateItem(index, { notes: event.target.value })} />
            </div>
          </article>
        ))}
      </section>

      <section className="ui-card grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label="Tipo de desconto" name="discount_type" value={discountType} onChange={(event) => setDiscountType(event.target.value as DiscountType | "")}>
            <option value="">Sem desconto</option>
            <option value="fixed">Valor fixo</option>
            <option value="percent">Percentual</option>
          </SelectField>
          <TextField label="Desconto" name="discount_value" min="0" step="0.01" type="number" value={discountValue} onChange={(event) => setDiscountValue(event.target.value)} />
          <SelectField label="Tipo de acrescimo" name="surcharge_type" value={surchargeType} onChange={(event) => setSurchargeType(event.target.value as SurchargeType | "")}>
            <option value="">Sem acrescimo</option>
            <option value="fixed">Valor fixo</option>
            <option value="percent">Percentual</option>
          </SelectField>
          <TextField label="Acrescimo" name="surcharge_value" min="0" step="0.01" type="number" value={surchargeValue} onChange={(event) => setSurchargeValue(event.target.value)} />
        </div>
        <div className="rounded-md bg-slate-950 p-4 text-white">
          <SummaryLine label="Subtotal" value={totals.subtotal} />
          <SummaryLine label="Desconto" value={totals.discountAmount} />
          <SummaryLine label="Acrescimo" value={totals.surchargeAmount} />
          <div className="mt-3 border-t border-white/20 pt-3">
            <span className="text-sm text-slate-300">Total</span>
            <strong className="block text-2xl">{formatCurrencyBRL(totals.total)}</strong>
          </div>
        </div>
      </section>

      {state.message ? <p className={`rounded-md border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>{state.message}</p> : null}

      <div className="flex justify-end">
        <button className="ui-button-primary w-full sm:w-auto" disabled={isPending || clients.length === 0} type="submit">
          {isPending ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function SummaryLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span className="text-slate-300">{label}</span>
      <strong>{formatCurrencyBRL(value)}</strong>
    </div>
  );
}

function IconButton({ children, disabled, label, onClick }: { children: React.ReactNode; disabled?: boolean; label: string; onClick: () => void }) {
  return (
    <button className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40" title={label} aria-label={label} disabled={disabled} type="button" onClick={onClick}>
      {children}
    </button>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

function TextField({ label, className = "", ...props }: TextFieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      <input className="ui-input" {...props} />
    </label>
  );
}

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
};

function SelectField({ label, className = "", children, ...props }: SelectFieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      <select className="ui-input" {...props}>
        {children}
      </select>
    </label>
  );
}

type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
};

function TextAreaField({ label, className = "", ...props }: TextAreaFieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      <textarea className="ui-input min-h-24" {...props} />
    </label>
  );
}
