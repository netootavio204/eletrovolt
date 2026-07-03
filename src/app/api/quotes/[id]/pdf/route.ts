import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { createElement } from "react";
import type { ComponentType } from "react";
import { QuotePdf } from "@/components/pdf/QuotePdf";
import { createClient } from "@/lib/supabase/server";
import type { CompanySettings } from "@/types/company-settings";
import type { QuoteWithItems } from "@/types/quote";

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

  const { data: quoteData, error: quoteError } = await supabase
    .from("quotes")
    .select("*, clients(*), quote_items(*, service_categories(id,name), services(id,name))")
    .eq("id", id)
    .eq("user_id", user.id)
    .order("sort_order", { referencedTable: "quote_items", ascending: true })
    .maybeSingle();

  if (quoteError) {
    return NextResponse.json({ message: "Nao foi possivel carregar o orcamento." }, { status: 500 });
  }

  if (!quoteData) {
    return NextResponse.json({ message: "Orcamento nao encontrado." }, { status: 404 });
  }

  const quote = quoteData as QuoteWithItems;
  const { data: companyData } = await supabase
    .from("company_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  const company = companyData as CompanySettings | null;
  const logoDataUrl = await logoToDataUrl(supabase, company?.logo_url);
  const pdfBuffer = await renderToBuffer(createElement(QuotePdf as ComponentType<any>, { company, logoDataUrl, quote }) as any);
  const url = new URL(request.url);
  const shouldDownload = url.searchParams.get("download") === "1";
  const filename = `${sanitizeFileName(quote.quote_number)}.pdf`;

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${shouldDownload ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store"
    }
  });
}
