import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkOrderForm } from "@/components/forms/work-order-form";
import { WorkOrderPdfActions } from "@/components/work-orders/work-order-pdf-actions";
import { updateWorkOrder, updateWorkOrderStatus } from "@/app/(dashboard)/work-orders/actions";
import { createClient } from "@/lib/supabase/server";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatWorkOrderStatus, workOrderStatusLabels } from "@/lib/formatters/document-status";
import type { WorkOrderStatus, WorkOrderWithItems } from "@/types/quote";

type WorkOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

const statusOptions = Object.keys(workOrderStatusLabels) as WorkOrderStatus[];

export default async function WorkOrderDetailPage({ params }: WorkOrderDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: workOrderData } = await supabase
    .from("work_orders")
    .select("*, clients(*), quotes(id,quote_number,status,title), work_order_items(*, service_categories(id,name), services(id,name))")
    .eq("id", id)
    .order("sort_order", { referencedTable: "work_order_items", ascending: true })
    .maybeSingle();
  const workOrder = workOrderData as WorkOrderWithItems | null;

  if (!workOrder) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-orange">Detalhe da OS</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">{workOrder.work_order_number} - {workOrder.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Cliente: {workOrder.clients?.name ?? "Cliente removido"} | Total: {formatCurrencyBRL(workOrder.total)}
          </p>
          {workOrder.quotes ? (
            <Link className="mt-2 inline-block text-sm font-semibold text-brand-blue hover:text-blue-700" href={`/quotes/${workOrder.quotes.id}`}>
              Origem: {workOrder.quotes.quote_number}
            </Link>
          ) : null}
        </div>
        <div className="space-y-3">
          <WorkOrderPdfActions workOrder={workOrder} />
          <form action={updateWorkOrderStatus} className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <input type="hidden" name="id" value={workOrder.id} />
            <label className="block text-sm font-medium text-slate-700">
              Status
              <select className="mt-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-blue-100" name="status" defaultValue={workOrder.status}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatWorkOrderStatus(status)}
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

      <WorkOrderForm action={updateWorkOrder} workOrder={workOrder} />
    </div>
  );
}
