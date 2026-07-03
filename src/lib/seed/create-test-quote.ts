import { calculateQuoteTotal } from "@/lib/calculations/quote-calculations";
import type { ChargeType } from "@/types/service";

type SupabaseServerClient = any;

const TEST_QUOTE_TITLE = "Orçamento teste completo - pintura residencial";

function nullable(value: string | null | undefined) {
  return value?.trim() ? value.trim() : null;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

async function findOrCreateClient(supabase: SupabaseServerClient, userId: string) {
  const seedClient = {
    user_id: userId,
    name: "Cliente Teste Residencial",
    phone: "(19) 99999-9999",
    email: "cliente.teste@email.com",
    address: "Rua das Palmeiras, 123",
    city: "Itapira",
    state: "SP",
    zip_code: "13970-000",
    notes: "Cliente criado automaticamente para teste de orçamento e PDF."
  };

  const { data: existingClient, error: existingError } = await supabase
    .from("clients")
    .select("id")
    .eq("user_id", userId)
    .eq("email", seedClient.email)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existingClient?.id) {
    const { error: updateError } = await supabase
      .from("clients")
      .update(seedClient)
      .eq("id", existingClient.id)
      .eq("user_id", userId);

    if (updateError) {
      throw updateError;
    }

    return existingClient.id as string;
  }

  const { data: createdClient, error: createError } = await supabase
    .from("clients")
    .insert(seedClient)
    .select("id")
    .single();

  if (createError || !createdClient) {
    throw createError ?? new Error("test_seed_client_not_created");
  }

  return createdClient.id as string;
}

async function findOrCreateCategory(supabase: SupabaseServerClient, userId: string, name: string) {
  const { data: existingCategory, error: existingError } = await supabase
    .from("service_categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existingCategory?.id) {
    const { error: updateError } = await supabase
      .from("service_categories")
      .update({ is_active: true })
      .eq("id", existingCategory.id)
      .eq("user_id", userId);

    if (updateError) {
      throw updateError;
    }

    return existingCategory.id as string;
  }

  const { data: createdCategory, error: createError } = await supabase
    .from("service_categories")
    .insert({ user_id: userId, name, is_active: true })
    .select("id")
    .single();

  if (createError || !createdCategory) {
    throw createError ?? new Error("test_seed_category_not_created");
  }

  return createdCategory.id as string;
}

async function findOrCreateService(
  supabase: SupabaseServerClient,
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
  const { data: existingService, error: existingError } = await supabase
    .from("services")
    .select("id")
    .eq("user_id", userId)
    .eq("name", service.name)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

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

  if (existingService?.id) {
    const { error: updateError } = await supabase
      .from("services")
      .update(payload)
      .eq("id", existingService.id)
      .eq("user_id", userId);

    if (updateError) {
      throw updateError;
    }

    return existingService.id as string;
  }

  const { data: createdService, error: createError } = await supabase
    .from("services")
    .insert(payload)
    .select("id")
    .single();

  if (createError || !createdService) {
    throw createError ?? new Error("test_seed_service_not_created");
  }

  return createdService.id as string;
}

export async function createTestQuoteSeed(supabase: SupabaseServerClient, userId: string) {
  const clientId = await findOrCreateClient(supabase, userId);
  const categoryNames = ["Pintura interna", "Pintura externa", "Textura", "Madeiramento", "Portão"];
  const categoryIds = new Map<string, string>();

  for (const categoryName of categoryNames) {
    categoryIds.set(categoryName, await findOrCreateCategory(supabase, userId, categoryName));
  }

  const services = [
    {
      name: "Pintura de parede interna",
      categoryName: "Pintura interna",
      description: "Aplicação de pintura em paredes internas.",
      chargeType: "square_meter" as ChargeType,
      unitLabel: "m²",
      unitPrice: 18,
      materialIncluded: false
    },
    {
      name: "Pintura de fachada",
      categoryName: "Pintura externa",
      description: "Pintura de fachada externa residencial.",
      chargeType: "square_meter" as ChargeType,
      unitLabel: "m²",
      unitPrice: 25,
      materialIncluded: false
    },
    {
      name: "Textura decorativa",
      categoryName: "Textura",
      description: "Aplicação de textura decorativa em parede.",
      chargeType: "square_meter" as ChargeType,
      unitLabel: "m²",
      unitPrice: 35,
      materialIncluded: true
    },
    {
      name: "Verniz em madeiramento",
      categoryName: "Madeiramento",
      description: "Aplicação de verniz em madeiramento.",
      chargeType: "square_meter" as ChargeType,
      unitLabel: "m²",
      unitPrice: 40,
      materialIncluded: false
    },
    {
      name: "Pintura de portão",
      categoryName: "Portão",
      description: "Pintura de portão com acabamento profissional.",
      chargeType: "unit" as ChargeType,
      unitLabel: "unidade",
      unitPrice: 350,
      materialIncluded: false
    }
  ];
  const serviceIds = new Map<string, string>();

  for (const service of services) {
    const categoryId = categoryIds.get(service.categoryName);
    if (!categoryId) {
      throw new Error("test_seed_category_missing");
    }

    serviceIds.set(
      service.name,
      await findOrCreateService(supabase, userId, {
        name: service.name,
        categoryId,
        description: service.description,
        chargeType: service.chargeType,
        unitLabel: service.unitLabel,
        unitPrice: service.unitPrice,
        materialIncluded: service.materialIncluded
      })
    );
  }

  const issueDate = new Date();
  const validUntil = new Date(issueDate);
  validUntil.setDate(validUntil.getDate() + 15);

  const items = [
    {
      category_id: categoryIds.get("Pintura interna") ?? null,
      service_id: serviceIds.get("Pintura de parede interna") ?? null,
      environment: "Sala e corredor",
      description: "Pintura de parede interna",
      charge_type: "square_meter" as ChargeType,
      quantity: 85,
      unit_price: 18,
      total: 1530,
      material_included: false,
      notes: null,
      sort_order: 0
    },
    {
      category_id: categoryIds.get("Pintura externa") ?? null,
      service_id: serviceIds.get("Pintura de fachada") ?? null,
      environment: "Fachada",
      description: "Pintura de fachada",
      charge_type: "square_meter" as ChargeType,
      quantity: 42,
      unit_price: 25,
      total: 1050,
      material_included: false,
      notes: null,
      sort_order: 1
    },
    {
      category_id: categoryIds.get("Textura") ?? null,
      service_id: serviceIds.get("Textura decorativa") ?? null,
      environment: "Parede decorativa da sala",
      description: "Textura decorativa",
      charge_type: "square_meter" as ChargeType,
      quantity: 18,
      unit_price: 35,
      total: 630,
      material_included: true,
      notes: null,
      sort_order: 2
    },
    {
      category_id: categoryIds.get("Madeiramento") ?? null,
      service_id: serviceIds.get("Verniz em madeiramento") ?? null,
      environment: "Madeiramento da varanda",
      description: "Verniz em madeiramento",
      charge_type: "square_meter" as ChargeType,
      quantity: 22,
      unit_price: 40,
      total: 880,
      material_included: false,
      notes: null,
      sort_order: 3
    },
    {
      category_id: categoryIds.get("Portão") ?? null,
      service_id: serviceIds.get("Pintura de portão") ?? null,
      environment: "Portão principal",
      description: "Pintura de portão",
      charge_type: "unit" as ChargeType,
      quantity: 1,
      unit_price: 350,
      total: 350,
      material_included: false,
      notes: null,
      sort_order: 4
    }
  ];

  const totals = calculateQuoteTotal({
    items: items.map((item) => ({
      chargeType: item.charge_type,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      manualTotal: item.total
    })),
    discountType: "fixed",
    discountValue: 140,
    surchargeType: "fixed",
    surchargeValue: 0
  });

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
    subtotal: totals.subtotal,
    discount_type: "fixed",
    discount_value: 140,
    discount_amount: totals.discountAmount,
    surcharge_type: "fixed",
    surcharge_value: 0,
    surcharge_amount: totals.surchargeAmount,
    total: totals.total,
    approved_at: null,
    rejected_at: null
  };

  const { data: existingQuote, error: existingError } = await supabase
    .from("quotes")
    .select("id, quote_number")
    .eq("user_id", userId)
    .eq("title", TEST_QUOTE_TITLE)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  let quoteId = existingQuote?.id as string | undefined;
  let quoteNumber = existingQuote?.quote_number as string | undefined;

  if (quoteId) {
    const { error: updateError } = await supabase
      .from("quotes")
      .update(quotePayload)
      .eq("id", quoteId)
      .eq("user_id", userId);

    if (updateError) {
      throw updateError;
    }

    const { error: deleteItemsError } = await supabase
      .from("quote_items")
      .delete()
      .eq("quote_id", quoteId)
      .eq("user_id", userId);

    if (deleteItemsError) {
      throw deleteItemsError;
    }
  } else {
    const { data: generatedNumber, error: numberError } = await supabase.rpc("next_document_number", {
      p_document_type: "quote"
    });

    if (numberError || !generatedNumber) {
      throw numberError ?? new Error("test_seed_quote_number_not_created");
    }

    quoteNumber = generatedNumber as string;

    const { data: createdQuote, error: createError } = await supabase
      .from("quotes")
      .insert({ ...quotePayload, quote_number: quoteNumber })
      .select("id")
      .single();

    if (createError || !createdQuote) {
      throw createError ?? new Error("test_seed_quote_not_created");
    }

    quoteId = createdQuote.id as string;
  }

  const { error: itemsError } = await supabase.from("quote_items").insert(
    items.map((item) => ({
      user_id: userId,
      quote_id: quoteId,
      category_id: item.category_id,
      service_id: item.service_id,
      environment: nullable(item.environment),
      description: item.description,
      charge_type: item.charge_type,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: totals.itemsTotal[item.sort_order] ?? item.total,
      material_included: item.material_included,
      notes: item.notes,
      sort_order: item.sort_order
    }))
  );

  if (itemsError) {
    throw itemsError;
  }

  return {
    quoteId,
    quoteNumber,
    total: totals.total,
    status: quotePayload.status,
    itemCount: items.length
  };
}
