import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) {
    process.env[match[1]] = match[2];
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anon || !service) {
  throw new Error("env_missing");
}

const admin = createClient(url, service, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const stamp = Date.now();
const password = "TempPass123!";
const users = [
  `codex-pintaos-os-a-${stamp}@example.com`,
  `codex-pintaos-os-b-${stamp}@example.com`
];
const createdUserIds = [];

async function createWorkOrderFromQuote(client, userId, quote) {
  const { data: existing, error: existingError } = await client
    .from("work_orders")
    .select("id")
    .eq("quote_id", quote.id)
    .eq("user_id", userId)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing?.id) return existing.id;

  if (quote.status !== "approved") {
    throw new Error("quote_not_approved");
  }

  const { data: workOrderNumber, error: numberError } = await client.rpc("next_document_number", {
    p_document_type: "work_order"
  });
  if (numberError) throw numberError;

  const { data: workOrder, error: workOrderError } = await client
    .from("work_orders")
    .insert({
      user_id: userId,
      quote_id: quote.id,
      client_id: quote.client_id,
      work_order_number: workOrderNumber,
      title: quote.title,
      description: quote.description,
      work_address: quote.work_address,
      planned_start_date: quote.estimated_start_date,
      status: "open",
      client_notes: quote.client_notes,
      internal_notes: quote.internal_notes,
      total: quote.total
    })
    .select("id")
    .single();
  if (workOrderError) throw workOrderError;

  const { data: quoteItems, error: quoteItemsError } = await client
    .from("quote_items")
    .select("*")
    .eq("quote_id", quote.id)
    .order("sort_order");
  if (quoteItemsError) throw quoteItemsError;

  const { error: itemsError } = await client.from("work_order_items").insert(
    quoteItems.map((item) => ({
      user_id: userId,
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
    }))
  );
  if (itemsError) throw itemsError;

  const { error: quoteUpdateError } = await client
    .from("quotes")
    .update({ status: "converted" })
    .eq("id", quote.id)
    .eq("user_id", userId);
  if (quoteUpdateError) throw quoteUpdateError;

  return workOrder.id;
}

try {
  for (const email of users) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: email.split("@")[0] }
    });
    if (error) throw error;
    createdUserIds.push(data.user.id);
  }

  const clientA = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const clientB = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  let auth = await clientA.auth.signInWithPassword({ email: users[0], password });
  if (auth.error) throw auth.error;
  auth = await clientB.auth.signInWithPassword({ email: users[1], password });
  if (auth.error) throw auth.error;

  const userA = (await clientA.auth.getUser()).data.user;
  if (!userA) throw new Error("missing_user_a");

  const { data: customer, error: customerError } = await clientA
    .from("clients")
    .insert({
      user_id: userA.id,
      name: "Cliente Fase 8",
      phone: "11999991111"
    })
    .select("*")
    .single();
  if (customerError) throw customerError;

  const { data: category, error: categoryError } = await clientA
    .from("service_categories")
    .insert({
      user_id: userA.id,
      name: "Categoria Fase 8",
      is_active: true
    })
    .select("*")
    .single();
  if (categoryError) throw categoryError;

  const { data: serviceRecord, error: serviceError } = await clientA
    .from("services")
    .insert({
      user_id: userA.id,
      category_id: category.id,
      name: "Servico Fase 8",
      description: "Servico copiado para OS",
      charge_type: "square_meter",
      unit_label: "m2",
      unit_price: 30,
      material_included: true,
      is_active: true
    })
    .select("*")
    .single();
  if (serviceError) throw serviceError;

  const { data: quoteNumber, error: quoteNumberError } = await clientA.rpc("next_document_number", {
    p_document_type: "quote"
  });
  if (quoteNumberError) throw quoteNumberError;

  const { data: quote, error: quoteError } = await clientA
    .from("quotes")
    .insert({
      user_id: userA.id,
      client_id: customer.id,
      quote_number: quoteNumber,
      title: "Orcamento aprovado Fase 8",
      description: "Descricao original do orcamento",
      work_address: "Rua da Obra, 8",
      issue_date: "2026-07-02",
      estimated_start_date: "2026-07-10",
      payment_terms: "50% entrada e 50% entrega",
      client_notes: "Observacao para cliente original",
      internal_notes: "Observacao interna original",
      status: "approved",
      subtotal: 390,
      total: 390
    })
    .select("*")
    .single();
  if (quoteError) throw quoteError;

  const quoteItemsPayload = [
    {
      user_id: userA.id,
      quote_id: quote.id,
      category_id: category.id,
      service_id: serviceRecord.id,
      environment: "Sala",
      description: "Pintura sala",
      charge_type: "square_meter",
      quantity: 10,
      unit_price: 30,
      total: 300,
      material_included: true,
      sort_order: 0
    },
    {
      user_id: userA.id,
      quote_id: quote.id,
      category_id: category.id,
      service_id: null,
      environment: "Porta",
      description: "Acabamento manual",
      charge_type: "manual",
      quantity: 1,
      unit_price: 90,
      total: 90,
      material_included: false,
      sort_order: 1
    }
  ];
  const { error: quoteItemsError } = await clientA.from("quote_items").insert(quoteItemsPayload);
  if (quoteItemsError) throw quoteItemsError;

  const workOrderId = await createWorkOrderFromQuote(clientA, userA.id, quote);
  const duplicateAttemptId = await createWorkOrderFromQuote(clientA, userA.id, quote);

  const { data: workOrderDetail, error: workOrderDetailError } = await clientA
    .from("work_orders")
    .select("*, work_order_items(*)")
    .eq("id", workOrderId)
    .single();
  if (workOrderDetailError) throw workOrderDetailError;

  const { data: listedWorkOrders, error: listedError } = await clientA
    .from("work_orders")
    .select("id")
    .eq("id", workOrderId);
  if (listedError) throw listedError;

  const { error: statusUpdateError } = await clientA
    .from("work_orders")
    .update({
      status: "in_progress",
      responsible_name: "Responsavel Fase 8",
      team_notes: "Equipe de teste"
    })
    .eq("id", workOrderId);
  if (statusUpdateError) throw statusUpdateError;

  const { data: updatedWorkOrder, error: updatedWorkOrderError } = await clientA
    .from("work_orders")
    .select("status,responsible_name,team_notes")
    .eq("id", workOrderId)
    .single();
  if (updatedWorkOrderError) throw updatedWorkOrderError;

  const { data: originalQuoteAfterOsEdit, error: originalQuoteError } = await clientA
    .from("quotes")
    .select("title,description,status")
    .eq("id", quote.id)
    .single();
  if (originalQuoteError) throw originalQuoteError;

  const { data: workOrdersForQuote, error: workOrdersForQuoteError } = await clientA
    .from("work_orders")
    .select("id")
    .eq("quote_id", quote.id);
  if (workOrdersForQuoteError) throw workOrdersForQuoteError;

  const { data: visibleToB, error: visibleToBError } = await clientB
    .from("work_orders")
    .select("id")
    .eq("id", workOrderId);
  if (visibleToBError) throw visibleToBError;

  console.log(
    JSON.stringify(
      {
        approvedQuoteConverted: Boolean(workOrderId),
        itemsCopiedCorrectly:
          workOrderDetail.work_order_items.length === 2 &&
          workOrderDetail.work_order_items.reduce((sum, item) => sum + Number(item.total), 0) === 390,
        workOrderAppearsInList: listedWorkOrders.length === 1,
        workOrderDetailOpens: workOrderDetail.id === workOrderId,
        statusCanChange:
          updatedWorkOrder.status === "in_progress" &&
          updatedWorkOrder.responsible_name === "Responsavel Fase 8",
        originalQuotePreserved:
          originalQuoteAfterOsEdit.title === quote.title &&
          originalQuoteAfterOsEdit.description === quote.description &&
          originalQuoteAfterOsEdit.status === "converted",
        noDuplicateWorkOrder: duplicateAttemptId === workOrderId && workOrdersForQuote.length === 1,
        userBCannotSeeUserAWorkOrder: visibleToB.length === 0
      },
      null,
      2
    )
  );
} finally {
  for (const id of createdUserIds) {
    await admin.auth.admin.deleteUser(id).catch(() => {});
  }
}
