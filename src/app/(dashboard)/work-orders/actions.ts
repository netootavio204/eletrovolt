"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { workOrderSchema } from "@/lib/validations/work-order";
import type { QuoteWithItems, WorkOrderStatus } from "@/types/quote";

export type WorkOrderActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: WorkOrderActionState = { ok: false, message: "" };

function nullable(value: string | null | undefined) {
  return value?.trim() ? value.trim() : null;
}

function nullableDate(value: string | null | undefined) {
  return value?.trim() ? value.trim() : null;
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

function formDataToPayload(formData: FormData) {
  return {
    planned_start_date: formData.get("planned_start_date"),
    planned_end_date: formData.get("planned_end_date"),
    real_start_date: formData.get("real_start_date"),
    real_end_date: formData.get("real_end_date"),
    responsible_name: formData.get("responsible_name"),
    team_notes: formData.get("team_notes"),
    status: formData.get("status"),
    client_notes: formData.get("client_notes"),
    internal_notes: formData.get("internal_notes")
  };
}

export async function convertQuoteToWorkOrder(quoteId: string) {
  const { supabase, user } = await getUserOrRedirect();

  const { data: existingWorkOrder } = await supabase
    .from("work_orders")
    .select("id")
    .eq("quote_id", quoteId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingWorkOrder?.id) {
    redirect(`/work-orders/${existingWorkOrder.id}`);
  }

  const { data: quoteData, error: quoteError } = await supabase
    .from("quotes")
    .select("*, quote_items(*)")
    .eq("id", quoteId)
    .eq("user_id", user.id)
    .maybeSingle();
  const quote = quoteData as QuoteWithItems | null;

  if (quoteError || !quote) {
    redirect(`/quotes/${quoteId}?conversion_error=not_found`);
  }

  if (quote.status !== "approved") {
    redirect(`/quotes/${quoteId}?conversion_error=not_approved`);
  }

  const { data: workOrderNumber, error: numberError } = await supabase.rpc("next_document_number", {
    p_document_type: "work_order"
  });

  if (numberError || !workOrderNumber) {
    redirect(`/quotes/${quoteId}?conversion_error=number`);
  }

  const { data: workOrder, error: workOrderError } = await supabase
    .from("work_orders")
    .insert({
      user_id: user.id,
      quote_id: quote.id,
      client_id: quote.client_id,
      work_order_number: workOrderNumber,
      title: quote.title,
      description: quote.description,
      work_address: quote.work_address,
      planned_start_date: quote.estimated_start_date,
      planned_end_date: null,
      real_start_date: null,
      real_end_date: null,
      responsible_name: null,
      team_notes: null,
      status: "open",
      client_notes: quote.client_notes,
      internal_notes: quote.internal_notes,
      total: quote.total
    })
    .select("id")
    .single();

  if (workOrderError || !workOrder) {
    redirect(`/quotes/${quoteId}?conversion_error=create`);
  }

  const itemPayloads = [...(quote.quote_items ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => ({
      user_id: user.id,
      work_order_id: workOrder.id,
      quote_item_id: item.id,
      category_id: item.category_id,
      service_id: item.service_id,
      environment: item.environment,
      description: item.description,
      charge_type: item.charge_type,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.total,
      material_included: item.material_included,
      notes: item.notes,
      sort_order: item.sort_order
    }));

  if (itemPayloads.length > 0) {
    const { error: itemsError } = await supabase.from("work_order_items").insert(itemPayloads);

    if (itemsError) {
      await supabase.from("work_orders").delete().eq("id", workOrder.id).eq("user_id", user.id);
      redirect(`/quotes/${quoteId}?conversion_error=items`);
    }
  }

  await supabase.from("quotes").update({ status: "converted" }).eq("id", quote.id).eq("user_id", user.id);

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${quote.id}`);
  revalidatePath("/work-orders");
  redirect(`/work-orders/${workOrder.id}`);
}

export async function convertQuoteToWorkOrderAction(formData: FormData) {
  const quoteId = formData.get("quote_id")?.toString();

  if (!quoteId) {
    return;
  }

  await convertQuoteToWorkOrder(quoteId);
}

export async function updateWorkOrder(
  _previousState: WorkOrderActionState = defaultState,
  formData: FormData
): Promise<WorkOrderActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return { ok: false, message: "Ordem de servico nao encontrada." };
  }

  const parsed = workOrderSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const { error } = await supabase
    .from("work_orders")
    .update({
      planned_start_date: nullableDate(parsed.data.planned_start_date),
      planned_end_date: nullableDate(parsed.data.planned_end_date),
      real_start_date: nullableDate(parsed.data.real_start_date),
      real_end_date: nullableDate(parsed.data.real_end_date),
      responsible_name: nullable(parsed.data.responsible_name),
      team_notes: nullable(parsed.data.team_notes),
      status: parsed.data.status,
      client_notes: nullable(parsed.data.client_notes),
      internal_notes: nullable(parsed.data.internal_notes)
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, message: "Nao foi possivel atualizar a ordem de servico." };
  }

  revalidatePath("/work-orders");
  revalidatePath(`/work-orders/${id}`);
  return { ok: true, message: "Ordem de servico atualizada com sucesso." };
}

export async function updateWorkOrderStatus(formData: FormData) {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString() as WorkOrderStatus | undefined;

  if (!id || !status || !["open", "scheduled", "in_progress", "paused", "finished", "cancelled"].includes(status)) {
    return;
  }

  await supabase.from("work_orders").update({ status }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/work-orders");
  revalidatePath(`/work-orders/${id}`);
}
