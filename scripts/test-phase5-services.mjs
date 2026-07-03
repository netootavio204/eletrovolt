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
  `codex-pintaos-services-a-${stamp}@example.com`,
  `codex-pintaos-services-b-${stamp}@example.com`
];
const createdUserIds = [];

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

  const { data: category, error: categoryError } = await clientA
    .from("service_categories")
    .insert({
      user_id: userA.id,
      name: "Categoria Fase 5",
      description: "Categoria criada no teste da fase 5",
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
      name: "Servico Fase 5",
      description: "Servico criado no teste da fase 5",
      charge_type: "square_meter",
      unit_label: "m2",
      unit_price: 25.5,
      material_included: true,
      is_active: true,
      notes: "Observacao de teste"
    })
    .select("*")
    .single();
  if (serviceError) throw serviceError;

  const { error: categoryUpdateError } = await clientA
    .from("service_categories")
    .update({ name: "Categoria Fase 5 Editada", is_active: false })
    .eq("id", category.id);
  if (categoryUpdateError) throw categoryUpdateError;

  const { error: serviceUpdateError } = await clientA
    .from("services")
    .update({ name: "Servico Fase 5 Editado", charge_type: "unit", unit_label: "unidade", is_active: false })
    .eq("id", serviceRecord.id);
  if (serviceUpdateError) throw serviceUpdateError;

  const { data: updatedCategory, error: updatedCategoryError } = await clientA
    .from("service_categories")
    .select("name,is_active")
    .eq("id", category.id)
    .single();
  if (updatedCategoryError) throw updatedCategoryError;

  const { data: updatedService, error: updatedServiceError } = await clientA
    .from("services")
    .select("name,charge_type,is_active,category_id")
    .eq("id", serviceRecord.id)
    .single();
  if (updatedServiceError) throw updatedServiceError;

  const { data: visibleCategoryToB, error: categoryRlsError } = await clientB
    .from("service_categories")
    .select("id")
    .eq("id", category.id);
  if (categoryRlsError) throw categoryRlsError;

  const { data: visibleServiceToB, error: serviceRlsError } = await clientB
    .from("services")
    .select("id")
    .eq("id", serviceRecord.id);
  if (serviceRlsError) throw serviceRlsError;

  const { data: activeServices, error: activeServicesError } = await clientA
    .from("services")
    .select("id")
    .eq("is_active", true)
    .eq("id", serviceRecord.id);
  if (activeServicesError) throw activeServicesError;

  console.log(
    JSON.stringify(
      {
        categoryInserted: Boolean(category.id),
        serviceInserted: Boolean(serviceRecord.id),
        categoryEditAndInactiveWorks: updatedCategory.name === "Categoria Fase 5 Editada" && updatedCategory.is_active === false,
        serviceEditAndInactiveWorks:
          updatedService.name === "Servico Fase 5 Editado" &&
          updatedService.charge_type === "unit" &&
          updatedService.is_active === false &&
          updatedService.category_id === category.id,
        inactiveServiceExcludedFromActiveQuery: activeServices.length === 0,
        userBCannotSeeUserACategory: visibleCategoryToB.length === 0,
        userBCannotSeeUserAService: visibleServiceToB.length === 0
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
