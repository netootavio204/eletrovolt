import Link from "next/link";
import { BriefcaseBusiness, ClipboardList, FilePlus2, Layers, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatDateBR } from "@/lib/formatters/date";
import { formatQuoteStatus, formatWorkOrderStatus } from "@/lib/formatters/document-status";
import { createClient } from "@/lib/supabase/server";
import type { Quote, WorkOrder } from "@/types/quote";

const openQuoteStatuses = ["draft", "sent", "under_review"];
const approvedQuoteStatuses = ["approved", "converted"];
const activeWorkOrderStatuses = ["open", "scheduled", "in_progress", "paused"];

const quickLinks = [
  { href: "/quotes/new", label: "Novo orcamento", icon: FilePlus2 },
  { href: "/clients", label: "Clientes", icon: Users },
  { href: "/services", label: "Servicos", icon: Layers },
  { href: "/work-orders", label: "OS", icon: ClipboardList }
];

function sumTotals(records: Array<{ total: number | string | null | undefined }>) {
  return records.reduce((sum, record) => sum + (Number(record.total) || 0), 0);
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">{value}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
      {message}
    </div>
  );
}

function LatestQuotes({ quotes }: { quotes: Quote[] }) {
  if (quotes.length === 0) {
    return <EmptyState message="Nenhum orcamento encontrado." />;
  }

  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {quotes.map((quote) => (
        <Link className="block p-4 transition hover:bg-slate-50" href={`/quotes/${quote.id}`} key={quote.id}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-950">{quote.quote_number}</p>
              <p className="mt-1 truncate text-sm text-slate-700">{quote.title}</p>
              <p className="mt-1 text-xs text-slate-500">{quote.clients?.name ?? "Cliente removido"}</p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="text-sm font-semibold text-slate-950">{formatCurrencyBRL(Number(quote.total) || 0)}</p>
              <p className="mt-1 text-xs text-slate-500">{formatDateBR(quote.issue_date)}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {formatQuoteStatus(quote.status)}
          </span>
        </Link>
      ))}
    </div>
  );
}

function LatestWorkOrders({ workOrders }: { workOrders: WorkOrder[] }) {
  if (workOrders.length === 0) {
    return <EmptyState message="Nenhuma ordem de servico encontrada." />;
  }

  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {workOrders.map((workOrder) => (
        <Link className="block p-4 transition hover:bg-slate-50" href={`/work-orders/${workOrder.id}`} key={workOrder.id}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-950">{workOrder.work_order_number}</p>
              <p className="mt-1 truncate text-sm text-slate-700">{workOrder.title}</p>
              <p className="mt-1 text-xs text-slate-500">{workOrder.clients?.name ?? "Cliente removido"}</p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="text-sm font-semibold text-slate-950">{formatCurrencyBRL(Number(workOrder.total) || 0)}</p>
              <p className="mt-1 text-xs text-slate-500">{formatDateBR(workOrder.created_at)}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {formatWorkOrderStatus(workOrder.status)}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [quotesResult, workOrdersResult] = await Promise.all([
    supabase
      .from("quotes")
      .select("*, clients(id,name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<Quote[]>(),
    supabase
      .from("work_orders")
      .select("*, clients(id,name), quotes(id,quote_number,status,title)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<WorkOrder[]>()
  ]);

  const quotes = quotesResult.data ?? [];
  const workOrders = workOrdersResult.data ?? [];
  const approvedQuotes = quotes.filter((quote) => approvedQuoteStatuses.includes(quote.status));

  const stats = [
    { label: "Total de orcamentos", value: quotes.length },
    { label: "Orcamentos em aberto", value: quotes.filter((quote) => openQuoteStatuses.includes(quote.status)).length },
    { label: "Orcamentos aprovados", value: approvedQuotes.length },
    { label: "Orcamentos recusados", value: quotes.filter((quote) => quote.status === "rejected").length },
    { label: "OS em andamento", value: workOrders.filter((workOrder) => activeWorkOrderStatuses.includes(workOrder.status)).length },
    { label: "OS finalizadas", value: workOrders.filter((workOrder) => workOrder.status === "finished").length },
    { label: "Valor total aprovado", value: formatCurrencyBRL(sumTotals(approvedQuotes)) }
  ];

  const latestQuotes = quotes.slice(0, 5);
  const latestWorkOrders = workOrders.slice(0, 5);
  const hasLoadError = Boolean(quotesResult.error || workOrdersResult.error);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-orange">Dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Visao geral</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Acompanhe orcamentos, ordens de servico e valores aprovados com dados reais da sua conta.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-950"
                href={item.href}
                key={item.href}
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {hasLoadError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Nao foi possivel carregar todos os indicadores do dashboard.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>

      {quotes.length === 0 && workOrders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
          <BriefcaseBusiness className="mx-auto text-slate-400" size={30} aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-slate-950">Nenhum dado para exibir</h2>
          <p className="mt-2 text-sm text-slate-600">Crie o primeiro orcamento para iniciar o acompanhamento.</p>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950">Ultimos orcamentos</h2>
            <Link className="text-sm font-semibold text-brand-blue hover:text-blue-700" href="/quotes">
              Ver todos
            </Link>
          </div>
          <LatestQuotes quotes={latestQuotes} />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950">Ultimas ordens de servico</h2>
            <Link className="text-sm font-semibold text-brand-blue hover:text-blue-700" href="/work-orders">
              Ver todas
            </Link>
          </div>
          <LatestWorkOrders workOrders={latestWorkOrders} />
        </section>
      </div>
    </div>
  );
}
