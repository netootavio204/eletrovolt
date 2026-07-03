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
  `codex-pintaos-clients-a-${stamp}@example.com`,
  `codex-pintaos-clients-b-${stamp}@example.com`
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

  const { data: inserted, error: insertError } = await clientA
    .from("clients")
    .insert({
      user_id: userA.id,
      name: "Cliente Fase 4",
      document: "123.456.789-00",
      phone: "11988887777",
      email: "cliente-fase4@example.com",
      address: "Rua Cliente, 44",
      city: "Sao Paulo",
      state: "SP",
      zip_code: "01000-000",
      notes: "Observacao inicial"
    })
    .select("*")
    .single();
  if (insertError) throw insertError;

  const { data: searchByName, error: searchNameError } = await clientA
    .from("clients")
    .select("id")
    .ilike("name", "%Fase 4%");
  if (searchNameError) throw searchNameError;

  const { data: searchByPhone, error: searchPhoneError } = await clientA
    .from("clients")
    .select("id")
    .ilike("phone", "%98888%");
  if (searchPhoneError) throw searchPhoneError;

  const { error: updateError } = await clientA
    .from("clients")
    .update({
      name: "Cliente Fase 4 Editado",
      notes: "Observacao editada"
    })
    .eq("id", inserted.id);
  if (updateError) throw updateError;

  const { data: updated, error: updatedError } = await clientA
    .from("clients")
    .select("name,notes")
    .eq("id", inserted.id)
    .single();
  if (updatedError) throw updatedError;

  const { data: visibleToB, error: visibleToBError } = await clientB
    .from("clients")
    .select("id")
    .eq("id", inserted.id);
  if (visibleToBError) throw visibleToBError;

  const { error: deleteError } = await clientA.from("clients").delete().eq("id", inserted.id);
  if (deleteError) throw deleteError;

  const { data: afterDelete, error: afterDeleteError } = await clientA
    .from("clients")
    .select("id")
    .eq("id", inserted.id);
  if (afterDeleteError) throw afterDeleteError;

  console.log(
    JSON.stringify(
      {
        insertedClient: Boolean(inserted.id),
        searchByNameWorks: searchByName.length === 1,
        searchByPhoneWorks: searchByPhone.length === 1,
        editWorks: updated.name === "Cliente Fase 4 Editado",
        userBCannotSeeUserAClient: visibleToB.length === 0,
        deleteWorks: afterDelete.length === 0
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
