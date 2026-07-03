"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { categorySchema } from "@/lib/validations/category";

export type CategoryActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: CategoryActionState = {
  ok: false,
  message: ""
};

function nullable(value: string | undefined) {
  return value?.trim() ? value.trim() : null;
}

function formDataToPayload(formData: FormData) {
  return {
    name: formData.get("name"),
    description: formData.get("description"),
    is_active: formData.get("is_active") === "on"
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

export async function createCategory(
  _previousState: CategoryActionState = defaultState,
  formData: FormData
): Promise<CategoryActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const parsed = categorySchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const { error } = await supabase.from("service_categories").insert({
    user_id: user.id,
    name: parsed.data.name,
    description: nullable(parsed.data.description),
    is_active: parsed.data.is_active
  });

  if (error) {
    return { ok: false, message: "Nao foi possivel criar a categoria." };
  }

  revalidatePath("/categories");
  revalidatePath("/services");
  return { ok: true, message: "Categoria salva com sucesso." };
}

export async function updateCategory(
  _previousState: CategoryActionState = defaultState,
  formData: FormData
): Promise<CategoryActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return { ok: false, message: "Categoria nao encontrada." };
  }

  const parsed = categorySchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const { error } = await supabase
    .from("service_categories")
    .update({
      name: parsed.data.name,
      description: nullable(parsed.data.description),
      is_active: parsed.data.is_active
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, message: "Nao foi possivel atualizar a categoria." };
  }

  revalidatePath("/categories");
  revalidatePath("/services");
  return { ok: true, message: "Categoria atualizada com sucesso." };
}

export async function toggleCategoryStatus(formData: FormData) {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();
  const isActive = formData.get("is_active") === "true";

  if (!id) {
    return;
  }

  await supabase
    .from("service_categories")
    .update({ is_active: !isActive })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/categories");
  revalidatePath("/services");
}
