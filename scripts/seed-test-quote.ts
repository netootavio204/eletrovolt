import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

type ChargeType = "square_meter" | "linear_meter" | "unit" | "daily" | "manual";
type SupabaseScriptClient = any;

const TEST_QUOTE_TITLE = "Orçamento teste completo - pintura residencial";
const CLIENT_EMAIL = "cliente.teste@email.com";

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;

  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separatorIndex = line.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável obrigatória ausente: ${name}`);
  return value;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function money(value: number) {
  return Math.round(value * 100) / 100;
}

async function findUserIdByEmail(supabase: SupabaseScriptClient, email: string) {
  const normalizedEmail = email.toLowerCase();
  let page = 1;

  while (page <= 100) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;

    const user = data.users.find((candidate: { email?: string }) => candidate.email?.toLowerCase() === normalizedEmail);
    if (user) return user.id;
    if (data.users.length < 1000) break;
    page += 1;
  }

  throw new Error("Usuário não encontrado. Configure SEED_USER_EMAIL no .env.local.");
}

async function upsertClient(supabase: SupabaseScriptClient, userId: string) {
  const payload = {
    user_id: userId,
    name: "Cliente Teste Residencial",
    phone: "(19) 99999-9999",
    email: CLIENT_EMAIL,
    address: "Rua das Palmeiras, 123",
    city: "Itapira",
    state: "SP",
    zip_code: "13970-000",
    notes: "Cliente criado automaticamente para teste de orçamento e PDF."
  };

  const { data: existing, error: existingError } = await supabase
    .from("clients")
    .select("id")
    .eq("user_id", userId)
    .eq("email", CLIENT_EMAIL)
    .maybeSingle();
  if (existingError) throw existingError;

  if (existing?.id) {
    const { error } = await supabase.from("clients").update(payload).eq("id", existing.id).eq("user_id", userId);
    if (error) throw error;
    return existing.id as string;
  }

  const { data, error } = await supabase.from("clients").insert(payload).select("id").single();
  if (error || !data) throw error ?? new Error("Cliente teste não foi criado.");
  return data.id as string;
}

async function upsertCategory(supabase: SupabaseScriptClient, userId: string, name: string) {
  const { data: existing, error: existingError } = await supabase
    .from("service_categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .maybeSingle();
  if (existingError) throw existingError;

  if (existing?.id) {
    const { error } = await supabase.from("service_categories").update({ name, is_active: true }).eq("id", existing.id).eq("user_id", userId);
    if (error) throw error;
    return existing.id as string;
  }

  const { data, error } = await supabase.from("service_categories").insert({ user_id: userId, name, is_active: true }).select("id").single();
  if (error || !data) throw error ?? new Error(`Categoria não foi criada: ${name}`);
  return data.id as string;
}

async function upsertService(
  supabase: SupabaseScriptClient,
  userId: string,
  service: {
    name: string;
    categoryId: string;
    description: string;
    chargeType: ChargeType;
    unitLabel: string;
    unitPrice: number;
    materialIncluded: boolean;
  }
) {
  const payload = {
    user_id: userId,
    category_id: service.categoryId,
    name: service.name,
    description: service.description,
    charge_type: service.chargeType,
    unit_label: service.unitLabel,
    unit_price: service.unitPrice,
    material_included: service.materialIncluded,
    is_active: true
  };
  const { data: existing, error: existingError } = await supabase.from("services").select("id").eq("user_id", userId).eq("name", service.name).maybeSingle();
  if (existingError) throw existingError;

  if (existing?.id) {
    const { error } = await supabase.from("services").update(payload).eq("id", existing.id).eq("user_id", userId);
    if (error) throw error;
    return existing.id as string;
  }

  const { data, error } = await supabase.from("services").insert(payload).select("id").single();
  if (error || !data) throw error ?? new Error(`Serviço não foi criado: ${service.name}`);
  return data.id as string;
}

async function nextQuoteNumber(supabase: SupabaseScriptClient, userId: string) {
  const { data: rpcNumber, error: rpcError } = await supabase.rpc("next_document_number", { p_document_type: "quote" });
  if (!rpcError && typeof rpcNumber === "string" && rpcNumber.trim()) return rpcNumber;

  const { data, error } = await supabase.from("quotes").select("quote_number").eq("user_id", userId).like("quote_number", "ORC-%");
  if (error) throw error;

  const maxNumber = (data ?? []).reduce((currentMax: number, row: { quote_number?: string | null }) => {
    const match = String(row.quote_number ?? "").match(/^ORC-(\d+)$/);
    return match ? Math.max(currentMax, Number(match[1])) : currentMax;
  }, 0);
  return `ORC-${String(maxNumber + 1).padStart(6, "0")}`;
}

async function main() {
  loadEnvFile(resolve(process.cwd(), ".env.local"));

  const supabase = createClient(requiredEnv("NEXT_PUBLIC_SUPABASE_URL"), requiredEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const userId = await findUserIdByEmail(supabase, requiredEnv("SEED_USER_EMAIL"));
  const clientId = await upsertClient(supabase, userId);
  const categoryNames = ["Pintura interna", "Pintura externa", "Textura", "Madeiramento", "Portão"];
  const categories = new Map<string, string>();

  for (const name of categoryNames) categories.set(name, await upsertCategory(supabase, userId, name));

  const serviceDefinitions = [
    ["Pintura de parede interna", "Pintura interna", "Aplicação de pintura em paredes internas.", "square_meter", "m²", 18, false],
    ["Pintura de fachada", "Pintura externa", "Pintura de fachada externa residencial.", "square_meter", "m²", 25, false],
    ["Textura decorativa", "Textura", "Aplicação de textura decorativa em parede.", "square_meter", "m²", 35, true],
    ["Verniz em madeiramento", "Madeiramento", "Aplicação de verniz em madeiramento.", "square_meter", "m²", 40, false],
    ["Pintura de portão", "Portão", "Pintura de portão com acabamento profissional.", "unit", "unidade", 350, false]
  ] as const;
  const services = new Map<string, string>();

  for (const [name, categoryName, description, chargeType, unitLabel, unitPrice, materialIncluded] of serviceDefinitions) {
    const categoryId = categories.get(categoryName);
    if (!categoryId) throw new Error(`Categoria não encontrada para serviço: ${name}`);
    services.set(name, await upsertService(supabase, userId, { name, categoryId, description, chargeType, unitLabel, unitPrice, materialIncluded }));
  }

  const issueDate = new Date();
  const validUntil = new Date(issueDate);
  validUntil.setDate(validUntil.getDate() + 15);

  const items = [
    ["Sala e corredor", "Pintura de parede interna", "Pintura interna", "square_meter", 85, 18, 1530, false, 1],
    ["Fachada", "Pintura de fachada", "Pintura externa", "square_meter", 42, 25, 1050, false, 2],
    ["Parede decorativa da sala", "Textura decorativa", "Textura", "square_meter", 18, 35, 630, true, 3],
    ["Madeiramento da varanda", "Verniz em madeiramento", "Madeiramento", "square_meter", 22, 40, 880, false, 4],
    ["Portão principal", "Pintura de portão", "Portão", "unit", 1, 350, 350, false, 5]
  ] as const;
  const subtotal = money(items.reduce((sum, item) => sum + item[6], 0));
  const discountAmount = 140;
  const total = money(subtotal - discountAmount);
  if (subtotal !== 4440 || total !== 4300) throw new Error(`Total inválido calculado pelo seed: subtotal=${subtotal}, total=${total}`);

  const quotePayload = {
    user_id: userId,
    client_id: clientId,
    title: TEST_QUOTE_TITLE,
    description: "Orçamento completo para pintura interna, fachada, textura decorativa, madeiramento e portão.",
    work_address: "Rua das Palmeiras, 123 - Itapira/SP",
    issue_date: isoDate(issueDate),
    valid_until: isoDate(validUntil),
    estimated_start_date: null,
    estimated_duration: "5 a 7 dias úteis",
    payment_terms: "50% na aprovação e 50% na conclusão dos serviços.",
    client_notes: "Valores sujeitos a alteração após vistoria presencial detalhada.",
    internal_notes: "Seed criado para teste visual, validação do PDF e teste manual de aprovação do orçamento.",
    status: "sent",
    subtotal,
    discount_type: "fixed",
    discount_value: 140,
    discount_amount: discountAmount,
    surcharge_type: "fixed",
    surcharge_value: 0,
    surcharge_amount: 0,
    total,
    approved_at: null,
    rejected_at: null
  };

  const { data: existingQuote, error: existingQuoteError } = await supabase.from("quotes").select("id, quote_number").eq("user_id", userId).eq("title", TEST_QUOTE_TITLE).maybeSingle();
  if (existingQuoteError) throw existingQuoteError;

  let quoteId = existingQuote?.id as string | undefined;
  let quoteNumber = existingQuote?.quote_number as string | undefined;
  if (quoteId) {
    const { error } = await supabase.from("quotes").update(quotePayload).eq("id", quoteId).eq("user_id", userId);
    if (error) throw error;
  } else {
    quoteNumber = await nextQuoteNumber(supabase, userId);
    const { data, error } = await supabase.from("quotes").insert({ ...quotePayload, quote_number: quoteNumber }).select("id").single();
    if (error || !data) throw error ?? new Error("Orçamento teste não foi criado.");
    quoteId = data.id as string;
  }

  const { error: deleteItemsError } = await supabase.from("quote_items").delete().eq("quote_id", quoteId).eq("user_id", userId);
  if (deleteItemsError) throw deleteItemsError;

  const { error: insertItemsError } = await supabase.from("quote_items").insert(
    items.map(([environment, description, categoryName, chargeType, quantity, unitPrice, itemTotal, materialIncluded, sortOrder]) => ({
      user_id: userId,
      quote_id: quoteId,
      category_id: categories.get(categoryName),
      service_id: services.get(description),
      environment,
      description,
      charge_type: chargeType,
      quantity,
      unit_price: unitPrice,
      total: itemTotal,
      material_included: materialIncluded,
      sort_order: sortOrder
    }))
  );
  if (insertItemsError) throw insertItemsError;

  const { count: itemCount, error: itemCountError } = await supabase.from("quote_items").select("id", { count: "exact", head: true }).eq("quote_id", quoteId).eq("user_id", userId);
  if (itemCountError) throw itemCountError;

  const { count: workOrderCount, error: workOrderError } = await supabase.from("work_orders").select("id", { count: "exact", head: true }).eq("quote_id", quoteId).eq("user_id", userId);
  if (workOrderError) throw workOrderError;
  if (workOrderCount !== 0) throw new Error(`Já existe OS vinculada a este orçamento (${workOrderCount}). O seed não criou OS, mas o teste exige nenhuma OS.`);

  console.log("Seed criado com sucesso.");
  console.log("Cliente: Cliente Teste Residencial");
  console.log(`Orçamento: ${quoteNumber}`);
  console.log(`ID do orçamento: ${quoteId}`);
  console.log("Status: sent");
  console.log("Subtotal: 4440.00");
  console.log("Desconto: 140.00");
  console.log("Total: 4300.00");
  console.log(`Itens criados: ${itemCount ?? 0}`);
  console.log("OS criada: NÃO");
  console.log("PDF: disponível na tela do orçamento");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
