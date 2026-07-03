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
  `codex-pintaos-settings-a-${stamp}@example.com`,
  `codex-pintaos-settings-b-${stamp}@example.com`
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

  await new Promise((resolve) => setTimeout(resolve, 1000));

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

  const { data: initialSettings, error: initialError } = await clientA
    .from("company_settings")
    .select("*")
    .single();
  if (initialError) throw initialError;

  const logoPath = `${userA.id}/phase3-logo.png`;
  const { error: uploadError } = await clientA.storage
    .from("company-assets")
    .upload(logoPath, new Blob(["png"], { type: "image/png" }), {
      contentType: "image/png",
      upsert: true
    });
  if (uploadError) throw uploadError;

  const updatePayload = {
    user_id: userA.id,
    company_name: "PintaOS Teste Pinturas",
    responsible_name: "Responsavel Teste",
    phone: "11999999999",
    email: users[0],
    document: "00.000.000/0001-00",
    address: "Rua de Teste, 123",
    city: "Sao Paulo",
    state: "SP",
    zip_code: "01000-000",
    logo_url: logoPath,
    default_payment_terms: "50% na aprovacao e 50% na entrega.",
    default_quote_validity_days: 20,
    default_footer_text: "Teste de rodape PintaOS."
  };

  const { error: updateError } = await clientA
    .from("company_settings")
    .upsert(updatePayload, { onConflict: "user_id" });
  if (updateError) throw updateError;

  const { data: reloadedSettings, error: reloadError } = await clientA
    .from("company_settings")
    .select("*")
    .single();
  if (reloadError) throw reloadError;

  const { data: visibleToB, error: visibleToBError } = await clientB
    .from("company_settings")
    .select("user_id")
    .eq("user_id", userA.id);
  if (visibleToBError) throw visibleToBError;

  const { data: signedLogo, error: signedLogoError } = await clientA.storage
    .from("company-assets")
    .createSignedUrl(logoPath, 60);
  if (signedLogoError) throw signedLogoError;

  await clientA.storage.from("company-assets").remove([logoPath]);

  console.log(
    JSON.stringify(
      {
        initialSettingsCreated: Boolean(initialSettings?.id),
        persistedCompanyName: reloadedSettings.company_name,
        persistedLogoPath: reloadedSettings.logo_url === logoPath,
        persistedValidityDays: reloadedSettings.default_quote_validity_days,
        userBCannotSeeUserASettings: visibleToB.length === 0,
        signedLogoCreated: Boolean(signedLogo?.signedUrl)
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
