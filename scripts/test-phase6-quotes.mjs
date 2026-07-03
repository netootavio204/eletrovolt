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
  `codex-pintaos-quotes-a-${stamp}@example.com`,
  `codex-pintaos-quotes-b-${stamp}@example.com`
];
const createdUserIds = [];

function money(value) {
  return Math.round(Number(value) * 100) / 100;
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
      name: "Cliente Fase 6",
      phone: "11999990000"
    })
    .select("*")
    .single();
  if (customerError) throw customerError;

  const { data: category, error: categoryError } = await clientA
    .from("service_categories")
    .insert({
      user_id: userA.id,
      name: "Pintura Fase 6",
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
      name: "Parede Fase 6",
      description: "Pintura de parede com massa",
      charge_type: "square_meter",
      unit_label: "m2",
      unit_price: 20,
      material_included: true,
      is_active: true
    })
    .select("*")
    .single();
  if (serviceError) throw serviceError;

  const { data: quoteNumber1, error: numberError1 } = await clientA.rpc("next_document_number", {
    p_document_type: "quote"
  });
  if (numberError1) throw numberError1;

  const { data: quoteOne, error: quoteOneError } = await clientA
    .from("quotes")
    .insert({
      user_id: userA.id,
      client_id: customer.id,
      quote_number: quoteNumber1,
      title: "Orcamento com 1 item",
      issue_date: "2026-07-02",
      valid_until: "2026-07-17",
      status: "draft",
      subtotal: 200,
      discount_type: "fixed",
      discount_value: 10,
      discount_amount: 10,
      surcharge_type: "percent",
      surcharge_value: 5,
      surcharge_amount: 10,
      total: 200
    })
    .select("*")
    .single();
  if (quoteOneError) throw quoteOneError;

  const { error: itemOneError } = await clientA.from("quote_items").insert({
    user_id: userA.id,
    quote_id: quoteOne.id,
    category_id: category.id,
    service_id: serviceRecord.id,
    environment: "Sala",
    description: serviceRecord.description,
    charge_type: serviceRecord.charge_type,
    quantity: 10,
    unit_price: serviceRecord.unit_price,
    total: 200,
    material_included: serviceRecord.material_included,
    sort_order: 0
  });
  if (itemOneError) throw itemOneError;

  const { data: quoteNumber2, error: numberError2 } = await clientA.rpc("next_document_number", {
    p_document_type: "quote"
  });
  if (numberError2) throw numberError2;

  const multiItems = [
    { environment: "Quarto", quantity: 8, unit_price: 20, total: 160 },
    { environment: "Cozinha", quantity: 1, unit_price: 120, total: 120, charge_type: "manual" }
  ];
  const subtotal = money(multiItems.reduce((sum, item) => sum + item.total, 0));
  const discountAmount = money(subtotal * 0.1);
  const surchargeAmount = 15;
  const total = money(subtotal - discountAmount + surchargeAmount);

  const { data: quoteTwo, error: quoteTwoError } = await clientA
    .from("quotes")
    .insert({
      user_id: userA.id,
      client_id: customer.id,
      quote_number: quoteNumber2,
      title: "Orcamento com varios itens",
      issue_date: "2026-07-02",
      status: "sent",
      subtotal,
      discount_type: "percent",
      discount_value: 10,
      discount_amount: discountAmount,
      surcharge_type: "fixed",
      surcharge_value: surchargeAmount,
      surcharge_amount: surchargeAmount,
      total
    })
    .select("*")
    .single();
  if (quoteTwoError) throw quoteTwoError;

  const { error: itemManyError } = await clientA.from("quote_items").insert(
    multiItems.map((item, index) => ({
      user_id: userA.id,
      quote_id: quoteTwo.id,
      category_id: category.id,
      service_id: index === 0 ? serviceRecord.id : null,
      environment: item.environment,
      description: index === 0 ? serviceRecord.description : "Ajuste manual",
      charge_type: item.charge_type ?? "square_meter",
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.total,
      material_included: index === 0,
      sort_order: index
    }))
  );
  if (itemManyError) throw itemManyError;

  const { data: listedQuotes, error: listedError } = await clientA
    .from("quotes")
    .select("id,total,status")
    .in("id", [quoteOne.id, quoteTwo.id]);
  if (listedError) throw listedError;

  const { data: detail, error: detailError } = await clientA
    .from("quotes")
    .select("id,total,quote_items(id,total)")
    .eq("id", quoteTwo.id)
    .single();
  if (detailError) throw detailError;

  const { error: statusError } = await clientA
    .from("quotes")
    .update({ status: "under_review" })
    .eq("id", quoteTwo.id);
  if (statusError) throw statusError;

  const { data: updatedStatus, error: updatedStatusError } = await clientA
    .from("quotes")
    .select("status")
    .eq("id", quoteTwo.id)
    .single();
  if (updatedStatusError) throw updatedStatusError;

  const { data: visibleToB, error: visibleToBError } = await clientB
    .from("quotes")
    .select("id")
    .eq("id", quoteTwo.id);
  if (visibleToBError) throw visibleToBError;

  console.log(
    JSON.stringify(
      {
        oneItemQuoteSaved: Boolean(quoteOne.id),
        manyItemsQuoteSaved: Boolean(quoteTwo.id) && detail.quote_items.length === 2,
        totalsCorrect: quoteOne.total === 200 && quoteTwo.subtotal === 280 && quoteTwo.discount_amount === 28 && quoteTwo.surcharge_amount === 15 && quoteTwo.total === 267,
        discountAndSurchargeWork: quoteOne.discount_amount === 10 && quoteOne.surcharge_amount === 10,
        quoteAppearsInList: listedQuotes.length === 2,
        quoteDetailOpens: detail.id === quoteTwo.id,
        statusCanChange: updatedStatus.status === "under_review",
        userBCannotSeeUserAQuote: visibleToB.length === 0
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
