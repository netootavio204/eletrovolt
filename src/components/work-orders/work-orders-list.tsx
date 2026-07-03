import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatDateBR } from "@/lib/formatters/date";
import { formatWorkOrderStatus } from "@/lib/formatters/document-status";
import type { WorkOrder } from "@/types/quote";

type WorkOrdersListProps = {
  workOrders: WorkOrder[];
};

export function WorkOrdersList({ workOrders }: WorkOrdersListProps) {
  if (workOrders.length === 0) {
    return (
      <div className="ui-empty">
        <ClipboardList className="mx-auto text-slate-400" size={28} aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-slate-950">Nenhuma ordem de servico encontrada</h2>
        <p className="mt-2 text-sm text-slate-600">Aprove um orcamento e converta em OS para acompanhar a execucao.</p>
      </div>
    );
  }

  return (
    <div className="ui-table-wrap">
      <div className="ui-table-scroll">
        <table className="ui-table">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Numero</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Titulo</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Criada em</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {workOrders.map((workOrder) => (
              <tr key={workOrder.id}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-950">{workOrder.work_order_number}</td>
                <td className="px-4 py-3 text-slate-700">{workOrder.clients?.name ?? "Cliente removido"}</td>
                <td className="px-4 py-3 text-slate-700">{workOrder.title}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{formatWorkOrderStatus(workOrder.status)}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateBR(workOrder.created_at)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-950">{formatCurrencyBRL(workOrder.total)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link className="font-semibold text-brand-blue hover:text-blue-700" href={`/work-orders/${workOrder.id}`}>
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
