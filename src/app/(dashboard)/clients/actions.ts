"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clientSchema } from "@/lib/validations/client";

export type ClientActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: ClientActionState = {
  ok: false,
  message: ""
};

function nullable(value: string | undefined) {
  return value?.trim() ? value.trim() : null;
}

function formDataToPayload(formData: FormData) {
  return {
    name: formData.get("name"),
    document: formData.get("document"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    city: formData.get("city"),
    state: formData.get("state"),
    zip_code: formData.get("zip_code"),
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

export async function createClientRecord(
  _previousState: ClientActionState = defaultState,
  formData: FormData
): Promise<ClientActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const parsed = clientSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const { error } = await supabase.from("clients").insert({
    user_id: user.id,
    name: parsed.data.name,
    document: nullable(parsed.data.document),
    phone: nullable(parsed.data.phone),
    email: nullable(parsed.data.email),
    address: nullable(parsed.data.address),
    city: nullable(parsed.data.city),
    state: nullable(parsed.data.state),
    zip_code: nullable(parsed.data.zip_code),
    notes: nullable(parsed.data.notes)
  });

  if (error) {
    return {
      ok: false,
      message: "Nao foi possivel criar o cliente."
    };
  }

  revalidatePath("/clients");
  return {
    ok: true,
    message: "Cliente salvo com sucesso."
  };
}

export async function updateClientRecord(
  _previousState: ClientActionState = defaultState,
  formData: FormData
): Promise<ClientActionState> {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return {
      ok: false,
      message: "Cliente nao encontrado."
    };
  }

  const parsed = clientSchema.safeParse(formDataToPayload(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const { error } = await supabase
    .from("clients")
    .update({
      name: parsed.data.name,
      document: nullable(parsed.data.document),
      phone: nullable(parsed.data.phone),
      email: nullable(parsed.data.email),
      address: nullable(parsed.data.address),
      city: nullable(parsed.data.city),
      state: nullable(parsed.data.state),
      zip_code: nullable(parsed.data.zip_code),
      notes: nullable(parsed.data.notes)
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return {
      ok: false,
      message: "Nao foi possivel atualizar o cliente."
    };
  }

  revalidatePath("/clients");
  return {
    ok: true,
    message: "Cliente atualizado com sucesso."
  };
}

export async function deleteClientRecord(formData: FormData) {
  const { supabase, user } = await getUserOrRedirect();
  const id = formData.get("id")?.toString();

  if (!id) {
    return;
  }

  await supabase.from("clients").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/clients");
}
