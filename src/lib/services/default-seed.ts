import type { SupabaseClient } from "@supabase/supabase-js";
import type { ChargeType } from "@/types/service";

const defaultCategories = [
  "Pintura interna",
  "Pintura externa",
  "Textura",
  "Cimento queimado",
  "Efeito marmore",
  "Madeiramento",
  "Verniz",
  "Portao",
  "Fachada",
  "Muro",
  "Teto",
  "Porta",
  "Outros"
];

const defaultServices: Array<{
  categoryName: string;
  name: string;
  chargeType: ChargeType;
  unitLabel: string;
  unitPrice: number;
}> = [
  { categoryName: "Pintura interna", name: "Pintura de parede interna", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Pintura externa", name: "Pintura de parede externa", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Textura", name: "Textura", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Cimento queimado", name: "Cimento queimado", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Efeito marmore", name: "Efeito marmore", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Verniz", name: "Verniz em madeiramento", chargeType: "square_meter", unitLabel: "m2", unitPrice: 0 },
  { categoryName: "Portao", name: "Pintura de portao", chargeType: "unit", unitLabel: "unidade", unitPrice: 0 },
  { categoryName: "Porta", name: "Pintura de porta", chargeType: "unit", unitLabel: "unidade", unitPrice: 0 },
  { categoryName: "Outros", name: "Diaria de pintura", chargeType: "daily", unitLabel: "diaria", unitPrice: 0 },
  { categoryName: "Outros", name: "Servico manual", chargeType: "manual", unitLabel: "manual", unitPrice: 0 }
];

type SeedCategory = {
  id: string;
  name: string;
};

export async function ensureDefaultServicesSeed(supabase: SupabaseClient, userId: string) {
  const { count, error: countError } = await supabase
    .from("service_categories")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (countError || (count ?? 0) > 0) {
    return;
  }

  const { data: insertedCategories, error: categoriesError } = await supabase
    .from("service_categories")
    .insert(
      defaultCategories.map((name) => ({
        user_id: userId,
        name,
        description: null,
        is_active: true
      }))
    )
    .select("id,name")
    .returns<SeedCategory[]>();

  if (categoriesError || !insertedCategories) {
    return;
  }

  const categoryByName = new Map(insertedCategories.map((category) => [category.name, category.id]));

  await supabase.from("services").insert(
    defaultServices.map((service) => ({
      user_id: userId,
      category_id: categoryByName.get(service.categoryName) ?? null,
      name: service.name,
      description: null,
      charge_type: service.chargeType,
      unit_label: service.unitLabel,
      unit_price: service.unitPrice,
      material_included: false,
      is_active: true,
      notes: "Servico inicial editavel."
    }))
  );
}
