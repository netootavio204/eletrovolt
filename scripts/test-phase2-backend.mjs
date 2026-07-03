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
const users = [
  `codex-pintaos-a-${stamp}@example.com`,
  `codex-pintaos-b-${stamp}@example.com`
];
const password = "TempPass123!";
const createdUserIds = [];

try {
  for (const email of users) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: email.split("@")[0] }
    });

    if (error) {
      throw error;
    }

    createdUserIds.push(data.user.id);
  }

  await new Promise((resolve) => setTimeout(resolve, 1000));

  const clientA = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const clientB = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  let authResult = await clientA.auth.signInWithPassword({
    email: users[0],
    password
  });
  if (authResult.error) throw authResult.error;

  authResult = await clientB.auth.signInWithPassword({
    email: users[1],
    password
  });
  if (authResult.error) throw authResult.error;

  const userA = (await clientA.auth.getUser()).data.user;
  if (!userA) {
    throw new Error("missing_user_a");
  }

  const { data: profilesA, error: profilesError } = await clientA
    .from("profiles")
    .select("user_id,name");
  if (profilesError) throw profilesError;

  const { data: settingsA, error: settingsError } = await clientA
    .from("company_settings")
    .select("user_id,company_name");
  if (settingsError) throw settingsError;

  const { data: insertedClient, error: insertClientError } = await clientA
    .from("clients")
    .insert({
      user_id: userA.id,
      name: "Cliente Teste RLS",
      email: "cliente@example.com"
    })
    .select("id,user_id")
    .single();
  if (insertClientError) throw insertClientError;

  const { data: clientSeenByB, error: clientSeenError } = await clientB
    .from("clients")
    .select("id")
    .eq("id", insertedClient.id);
  if (clientSeenError) throw clientSeenError;

  const { data: orc1, error: orc1Error } = await clientA.rpc("next_document_number", {
    p_document_type: "quote"
  });
  if (orc1Error) throw orc1Error;

  const { data: os1, error: os1Error } = await clientA.rpc("next_document_number", {
    p_document_type: "work_order"
  });
  if (os1Error) throw os1Error;

  const { data: orcB, error: orcBError } = await clientB.rpc("next_document_number", {
    p_document_type: "quote"
  });
  if (orcBError) throw orcBError;

  const textPath = `${userA.id}/logo-test.txt`;
  const { error: textUploadError } = await clientA.storage
    .from("company-assets")
    .upload(textPath, new Blob(["ok"], { type: "text/plain" }), {
      contentType: "text/plain",
      upsert: true
    });

  const pngPath = `${userA.id}/logo-test.png`;
  const { error: pngUploadError } = await clientA.storage
    .from("company-assets")
    .upload(pngPath, new Blob(["png"], { type: "image/png" }), {
      contentType: "image/png",
      upsert: true
    });
  if (pngUploadError) throw pngUploadError;

  const { error: removeError } = await clientA.storage.from("company-assets").remove([pngPath]);
  if (removeError) throw removeError;

  console.log(
    JSON.stringify(
      {
        profilesVisibleToUserA: profilesA.length,
        settingsVisibleToUserA: settingsA.length,
        userBCannotSeeUserAClient: clientSeenByB.length === 0,
        firstQuoteNumberUserA: orc1,
        firstWorkOrderNumberUserA: os1,
        firstQuoteNumberUserB: orcB,
        textUploadRejectedByMime: Boolean(textUploadError),
        pngUploadAndRemove: true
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
