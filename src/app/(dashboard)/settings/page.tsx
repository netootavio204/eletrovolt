import { CompanySettingsForm } from "@/components/forms/company-settings-form";
import { createClient } from "@/lib/supabase/server";
import type { CompanySettings } from "@/types/company-settings";

function defaultSettings(userId: string, email: string | null): Omit<CompanySettings, "id" | "created_at" | "updated_at"> {
  return {
    user_id: userId,
    company_name: "Minha Empresa de Pintura",
    responsible_name: "",
    phone: "",
    email: email ?? "",
    document: "",
    address: "",
    city: "",
    state: "",
    zip_code: "",
    logo_url: null,
    default_payment_terms: "Condicoes de pagamento a combinar.",
    default_quote_validity_days: 15,
    default_footer_text: "Obrigado pela preferencia."
  };
}

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: existingSettings } = await supabase
    .from("company_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<CompanySettings>();

  let settings = existingSettings;

  if (!settings) {
    const { data: createdSettings } = await supabase
      .from("company_settings")
      .upsert(defaultSettings(user.id, user.email ?? null), { onConflict: "user_id" })
      .select("*")
      .single<CompanySettings>();

    settings = createdSettings ?? ({
      id: "",
      created_at: "",
      updated_at: "",
      ...defaultSettings(user.id, user.email ?? null)
    } as CompanySettings);
  }

  let logoPreviewUrl: string | null = null;
  if (settings.logo_url) {
    const { data } = await supabase.storage
      .from("company-assets")
      .createSignedUrl(settings.logo_url, 60 * 10);
    logoPreviewUrl = data?.signedUrl ?? null;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-orange">Configuracoes</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">Dados da empresa</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Configure as informacoes que serao usadas nos documentos profissionais do PintaOS.
        </p>
      </div>
      <CompanySettingsForm settings={settings} logoPreviewUrl={logoPreviewUrl} />
    </div>
  );
}
