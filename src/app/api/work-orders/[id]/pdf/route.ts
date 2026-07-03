import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { createElement } from "react";
import type { ComponentType } from "react";
import { WorkOrderPdf } from "@/components/pdf/WorkOrderPdf";
import { createClient } from "@/lib/supabase/server";
import type { CompanySettings } from "@/types/company-settings";
import type { WorkOrderWithItems } from "@/types/quote";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function logoToDataUrl(supabase: Awaited<ReturnType<typeof createClient>>, logoPath: string | null | undefined) {
  if (!logoPath) {
    return null;
  }

  if (logoPath.startsWith("http://") || logoPath.startsWith("https://") || logoPath.startsWith("data:")) {
    return logoPath;
  }

  const { data, error } = await supabase.storage.from("company-assets").download(logoPath);

  if (error || !data) {
    return null;
  }

  const contentType = data.type || "image/png";
  const buffer = Buffer.from(await data.arrayBuffer());

  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

function sanitizeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  }

  const { data: workOrderData, error: workOrderError } = await supabase
    .from("work_orders")
    .select("*, clients(*), quotes(id,quote_number,status,title), work_order_items(*, service_categories(id,name), services(id,name))")
    .eq("id", id)
    .eq("user_id", user.id)
    .order("sort_order", { referencedTable: "work_order_items", ascending: true })
    .maybeSingle();

  if (workOrderError) {
    return NextResponse.json({ message: "Nao foi possivel carregar a ordem de servico." }, { status: 500 });
  }

  if (!workOrderData) {
    return NextResponse.json({ message: "Ordem de servico nao encontrada." }, { status: 404 });
  }

  const workOrder = workOrderData as WorkOrderWithItems;
  const { data: companyData } = await supabase
    .from("company_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  const company = companyData as CompanySettings | null;
  const logoDataUrl = await logoToDataUrl(supabase, company?.logo_url);
  const pdfBuffer = await renderToBuffer(createElement(WorkOrderPdf as ComponentType<any>, { company, logoDataUrl, workOrder }) as any);
  const url = new URL(request.url);
  const shouldDownload = url.searchParams.get("download") === "1";
  const filename = `${sanitizeFileName(workOrder.work_order_number)}.pdf`;

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${shouldDownload ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store"
    }
  });
}
