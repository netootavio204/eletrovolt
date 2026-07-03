"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { calculateQuoteTotal } from "@/lib/calculations/quote-calculations";
import { createTestQuoteSeed } from "@/lib/seed/create-test-quote";
import { createClient } from "@/lib/supabase/server";
import { quoteSchema } from "@/lib/validations/quote";
import type { QuoteStatus } from "@/types/quote";

export type QuoteActionState = {
  ok: boolean;
  message: string;
  quoteId?: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: QuoteActionState = { ok: false, message: "" };

function nullable(value: string | null | undefined) {
  return value?.trim() ? value.trim() : null;
}

function nullableDate(value: string | null | undefined) {
  return value?.trim() ? value.trim() : null;
}

function formDataToPayload(formData: FormData) {
  const rawItems = formData.get("items_json")?.toString() ?? "[]";
  let items: unknown[] = [];

  try {
    const parsed = JSON.parse(rawItems);
    items = Array.isArray(parsed) ? parsed : [];
  } catch {
    items = [];
  }

  return {
    client_id: formData.get("client_id"),
    title: formData.get("title"),
    description: formData.get("description"),
    work_address: formData.get("work_address"),
    issue_date: formData.get("issue_date"),
    valid_until: formData.get("valid_until"),
    estimated_start_date: formData.get("estimated_start_date"),
    estimated_duration: formData.get("estimated_duration"),
    payment_terms: formData.get("payment_terms"),
    client_notes: formData.get("client_notes"),
    internal_notes: formData.get("internal_notes"),
    status: formData.get("status") || "draft",
    discount_type: formData.get("discount_type") || null,
    discount_value: formData.get("discount_value") || 0,
    surcharge_type: formData.get("surcharge_type") || null,
    surcharge_value: formData.get("surcharge_value") || 0,
    subtotal: formData.get("subtotal") || 0,
    discount_amount: formData.get("discount_amount") || 0,
    surcharge_amount: formData.get("surcharge_amount") || 0,
    total: formData.get("total") || 0,
    items
  };
}

async function getUserOrRedirect() {
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return { supabase, user };
}

async function userOwnsClient(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, clientId: string) {
  const { data } = await supabase.from("clients").select("id").eq("id", clientId).eq("user_id", userId).maybeSingle();
  return Boolean(data);
}

function normalizeParsedQuote(parsed: ReturnType<typeof quoteSchema.parse>) {
  const calculated = calculateQuoteTotal({
    items: parsed.items.map((item) => ({
      chargeType: item.charge_type,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      manualTotal: item.total
    })),
    discountType: parsed.discount_type,
    discountValue: parsed.discount_value,
    surchargeType: parsed.surcharge_type,
    surchargeValue: parsed.surcharge_value
  });

  return {
    ...parsed,
    subtotal: calculated.subtotal,
    discount_amount: calculated.discountAmount,
    surcharge_amount: calculated.surchargeAmount,
    total: calculated.total,
    items: parsed.items.map((item, index) => ({
      ...item,
      total: calculated.itemsTotal[index] ?? 0,
      sort_order: index
    }))
  };
}

function quotePayload(userId: string, quote: ReturnType<typeof normalizeParsedQuote>, quoteNumber?: string) {
  return {
    user_id: userId,
    ...(quoteNumber ? { quote_number: quoteNumber } : {}),
    client_id: quote.client_id,
    title: quote.title,
    description: nullable(quote.description),
    work_address: nullable(quote.work_address),
    issue_date: quote.issue_date,
    valid_until: nullableDate(quote.valid_until),
    estimated_start_date: nullableDate(quote.estimated_start_date),
    estimated_duration: nullable(quote.estimated_duration),
    payment_terms: nullable(quote.payment_terms),
    client_notes: nullable(quote.client_notes),
    internal_notes: nullable(quote.internal_notes),
    status: quote.status,
    subtotal: quote.subtotal,
    discount_type: quote.discount_type,
    discount_value: quote.discount_value,
    discount_amount: quote.discount_amount,
    surcharge_type: quote.surcharge_type,
    surcharge_value: quote.surcharge_value,
    surcharge_amount: quote.surcharge_amount,
    total: quote.total,
    approved_at: quote.status === "approved" ? new Date().toISOString() : null,
    rejected_at: quote.status === "rejected" ? new Date().toISOString() : null
  };
}

function itemPayloads(userId: string, quoteId: string, quote: ReturnType<typeof normalizeParsedQuote>) {
  return quote.items.map((item) => ({
    user_id: userId,
    quote_id: quoteId,
    category_id: item.category_id ?? null,
    service_id: item.service_id ?? null,
    environment: nullable(item.environment),
    description: item.description,
    charge_type: item.charge_type,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total: item.total,
    material_included: item.material_included,
    notes: nullable(item.notes),
    sort_order: item.sort_order
  }));
}

export async function createDevelopmentSeedQuote() {
  if (process.env.NODE_ENV !== "development") {
    redirect("/quotes");
  }

  const { supabase, user } = await getUserOrRedirect();
  const { quoteId: seedQuoteId } = await createTestQuoteSeed(supabase, user.id);

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${seedQuoteId}`);
  redirect(`/quotes/${seedQuoteId}`);

}

export async function createQuote(_previousState: QuoteActionState = defaultState, formData: FormData): Promise<QuoteActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const parsed = quoteSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return { ok: false, message: "Revise os campos destacados.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  if (!(await userOwnsClient(supabase, user.id, parsed.data.client_id))) {
    return { ok: false, message: "Selecione um cliente valido." };
  }

  const quote = normalizeParsedQuote(parsed.data);
  const { data: quoteNumber, error: numberError } = await supabase.rpc("next_document_number", { p_document_type: "quote" });

  if (numberError || !quoteNumber) {
    return { ok: false, message: "Nao foi possivel gerar o numero do orcamento." };
  }

  const { data: savedQuote, error: quoteError } = await supabase
    .from("quotes")
    .insert(quotePayload(user.id, quote, quoteNumber))
    .select("id")
    .single();

  if (quoteError || !savedQuote) {
    return { ok: false, message: "Nao foi possivel salvar o orcamento." };
  }

  const { error: itemsError } = await supabase.from("quote_items").insert(itemPayloads(user.id, savedQuote.id, quote));

  if (itemsError) {
    await supabase.from("quotes").delete().eq("id", savedQuote.id).eq("user_id", user.id);
    return { ok: false, message: "Nao foi possivel salvar os itens do orcamento." };
  }

  revalidatePath("/quotes");
  redirect(`/quotes/${savedQuote.id}`);
}

export async function updateQuote(_previousState: QuoteActionState = defaultState, formData: FormData): Promise<QuoteActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return { ok: false, message: "Orcamento nao encontrado." };
  }

  const parsed = quoteSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return { ok: false, message: "Revise os campos destacados.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  if (!(await userOwnsClient(supabase, user.id, parsed.data.client_id))) {
    return { ok: false, message: "Selecione um cliente valido." };
  }

  const quote = normalizeParsedQuote(parsed.data);
  const { error: quoteError } = await supabase.from("quotes").update(quotePayload(user.id, quote)).eq("id", id).eq("user_id", user.id);

  if (quoteError) {
    return { ok: false, message: "Nao foi possivel atualizar o orcamento." };
  }

  const { error: deleteError } = await supabase.from("quote_items").delete().eq("quote_id", id).eq("user_id", user.id);

  if (deleteError) {
    return { ok: false, message: "Nao foi possivel atualizar os itens do orcamento." };
  }

  const { error: itemsError } = await supabase.from("quote_items").insert(itemPayloads(user.id, id, quote));

  if (itemsError) {
    return { ok: false, message: "Nao foi possivel salvar os itens do orcamento." };
  }

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${id}`);
  return { ok: true, message: "Orcamento atualizado com sucesso.", quoteId: id };
}

export async function updateQuoteStatus(formData: FormData) {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString() as QuoteStatus | undefined;

  if (!id || !status || !["draft", "sent", "under_review", "approved", "rejected", "cancelled"].includes(status)) {
    return;
  }

  await supabase
    .from("quotes")
    .update({
      status,
      approved_at: status === "approved" ? new Date().toISOString() : null,
      rejected_at: status === "rejected" ? new Date().toISOString() : null
    })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${id}`);
}
