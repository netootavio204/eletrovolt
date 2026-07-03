"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { chargeTypeUnitLabels } from "@/lib/formatters/charge-type";
import { serviceSchema } from "@/lib/validations/service";

export type ServiceActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: ServiceActionState = {
  ok: false,
  message: ""
};

function nullable(value: string | undefined) {
  return value?.trim() ? value.trim() : null;
}

function formDataToPayload(formData: FormData) {
  return {
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    charge_type: formData.get("charge_type"),
    unit_label: formData.get("unit_label"),
    unit_price: formData.get("unit_price"),
    material_included: formData.get("material_included") === "on",
    is_active: formData.get("is_active") === "on",
    notes: formData.get("notes")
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

async function userOwnsCategory(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, categoryId: string) {
  const { data } = await supabase
    .from("service_categories")
    .select("id")
    .eq("id", categoryId)
    .eq("user_id", userId)
    .maybeSingle();

  return Boolean(data);
}

export async function createService(
  _previousState: ServiceActionState = defaultState,
  formData: FormData
): Promise<ServiceActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const parsed = serviceSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  if (!(await userOwnsCategory(supabase, user.id, parsed.data.category_id))) {
    return { ok: false, message: "Selecione uma categoria valida." };
  }

  const { error } = await supabase.from("services").insert({
    user_id: user.id,
    category_id: parsed.data.category_id,
    name: parsed.data.name,
    description: nullable(parsed.data.description),
    charge_type: parsed.data.charge_type,
    unit_label: nullable(parsed.data.unit_label) ?? chargeTypeUnitLabels[parsed.data.charge_type],
    unit_price: parsed.data.unit_price,
    material_included: parsed.data.material_included,
    is_active: parsed.data.is_active,
    notes: nullable(parsed.data.notes)
  });

  if (error) {
    return { ok: false, message: "Nao foi possivel criar o servico." };
  }

  revalidatePath("/services");
  return { ok: true, message: "Servico salvo com sucesso." };
}

export async function updateService(
  _previousState: ServiceActionState = defaultState,
  formData: FormData
): Promise<ServiceActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return { ok: false, message: "Servico nao encontrado." };
  }

  const parsed = serviceSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  if (!(await userOwnsCategory(supabase, user.id, parsed.data.category_id))) {
    return { ok: false, message: "Selecione uma categoria valida." };
  }

  const { error } = await supabase
    .from("services")
    .update({
      category_id: parsed.data.category_id,
      name: parsed.data.name,
      description: nullable(parsed.data.description),
      charge_type: parsed.data.charge_type,
      unit_label: nullable(parsed.data.unit_label) ?? chargeTypeUnitLabels[parsed.data.charge_type],
      unit_price: parsed.data.unit_price,
      material_included: parsed.data.material_included,
      is_active: parsed.data.is_active,
      notes: nullable(parsed.data.notes)
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, message: "Nao foi possivel atualizar o servico." };
  }

  revalidatePath("/services");
  return { ok: true, message: "Servico atualizado com sucesso." };
}

export async function toggleServiceStatus(formData: FormData) {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();
  const isActive = formData.get("is_active") === "true";

  if (!id) {
    return;
  }

  await supabase.from("services").update({ is_active: !isActive }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/services");
}
