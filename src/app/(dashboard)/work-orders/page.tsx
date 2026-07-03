import { WorkOrdersList } from "@/components/work-orders/work-orders-list";
import { createClient } from "@/lib/supabase/server";
import type { WorkOrder } from "@/types/quote";

export default async function WorkOrdersPage() {
  const supabase = await createClient();
  const { data: workOrders, error } = await supabase
    .from("work_orders")
    .select("*, clients(id,name,phone,email), quotes(id,quote_number,status,title)")
    .order("created_at", { ascending: false })
    .returns<WorkOrder[]>();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-orange">Ordens de servico</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">Ordens de servico</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Acompanhe as ordens geradas a partir de orcamentos aprovados.
        </p>
      </div>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Nao foi possivel carregar as ordens de servico.
        </p>
      ) : (
        <WorkOrdersList workOrders={workOrders ?? []} />
      )}
    </div>
  );
}
