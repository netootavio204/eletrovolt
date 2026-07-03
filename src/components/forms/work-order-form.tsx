"use client";

import { useActionState } from "react";
import { formatChargeType } from "@/lib/formatters/charge-type";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { workOrderStatusLabels } from "@/lib/formatters/document-status";
import type { WorkOrderActionState } from "@/app/(dashboard)/work-orders/actions";
import type { WorkOrderStatus, WorkOrderWithItems } from "@/types/quote";

type WorkOrderFormProps = {
  action: (previousState: WorkOrderActionState, formData: FormData) => Promise<WorkOrderActionState>;
  workOrder: WorkOrderWithItems;
};

const initialState: WorkOrderActionState = { ok: false, message: "" };
const statuses = Object.keys(workOrderStatusLabels) as WorkOrderStatus[];

function fieldValue(value: string | null | undefined) {
  return value ?? "";
}

export function WorkOrderForm({ action, workOrder }: WorkOrderFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const sortedItems = [...(workOrder.work_order_items ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={workOrder.id} />
      <section className="ui-card">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Data prevista de inicio" name="planned_start_date" type="date" defaultValue={fieldValue(workOrder.planned_start_date)} />
          <TextField label="Data prevista de termino" name="planned_end_date" type="date" defaultValue={fieldValue(workOrder.planned_end_date)} />
          <TextField label="Data real de inicio" name="real_start_date" type="date" defaultValue={fieldValue(workOrder.real_start_date)} />
          <TextField label="Data real de termino" name="real_end_date" type="date" defaultValue={fieldValue(workOrder.real_end_date)} />
          <TextField label="Responsavel" name="responsible_name" defaultValue={fieldValue(workOrder.responsible_name)} />
          <SelectField label="Status" name="status" defaultValue={workOrder.status}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {workOrderStatusLabels[status]}
              </option>
            ))}
          </SelectField>
          <TextAreaField label="Equipe/observacoes tecnicas" name="team_notes" defaultValue={fieldValue(workOrder.team_notes)} />
          <TextAreaField label="Observacoes para cliente" name="client_notes" defaultValue={fieldValue(workOrder.client_notes)} />
          <TextAreaField label="Observacoes internas" name="internal_notes" defaultValue={fieldValue(workOrder.internal_notes)} />
        </div>
      </section>

      <section className="ui-card">
        <h2 className="text-base font-semibold text-slate-950">Itens copiados do orcamento</h2>
        <div className="ui-table-scroll mt-4">
          <table className="ui-table">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Descricao</th>
                <th className="px-3 py-2">Local</th>
                <th className="px-3 py-2">Cobranca</th>
                <th className="px-3 py-2 text-right">Qtd.</th>
                <th className="px-3 py-2 text-right">Valor un.</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 text-slate-700">{item.description}</td>
                  <td className="px-3 py-2 text-slate-600">{item.environment ?? "-"}</td>
                  <td className="px-3 py-2 text-slate-600">{formatChargeType(item.charge_type)}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{Number(item.quantity).toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{formatCurrencyBRL(item.unit_price)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-950">{formatCurrencyBRL(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {state.message ? <p className={`rounded-md border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>{state.message}</p> : null}

      <div className="flex justify-end">
        <button className="ui-button-primary w-full sm:w-auto" disabled={isPending} type="submit">
          {isPending ? "Salvando..." : "Salvar OS"}
        </button>
      </div>
    </form>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string };

function TextField({ label, ...props }: TextFieldProps) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className="ui-input" {...props} />
    </label>
  );
}

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string };

function SelectField({ label, children, ...props }: SelectFieldProps) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select className="ui-input" {...props}>
        {children}
      </select>
    </label>
  );
}

type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

function TextAreaField({ label, ...props }: TextAreaFieldProps) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <textarea className="ui-input min-h-24" {...props} />
    </label>
  );
}
