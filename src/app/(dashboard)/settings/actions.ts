"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { companySettingsSchema } from "@/lib/validations/company-settings";

export type CompanySettingsActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const defaultState: CompanySettingsActionState = {
  ok: false,
  message: ""
};

function extensionFromFile(file: File) {
  const mimeExtensions: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/svg+xml": "svg"
  };
  const mimeExtension = mimeExtensions[file.type];
  const nameExtension = file.name.split(".").pop();
  return (mimeExtension || nameExtension || "png").toLowerCase();
}

export async function saveCompanySettings(
  _previousState: CompanySettingsActionState = defaultState,
  formData: FormData
): Promise<CompanySettingsActionState> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const parsed = companySettingsSchema.safeParse({
    company_name: formData.get("company_name"),
    responsible_name: formData.get("responsible_name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    document: formData.get("document"),
    address: formData.get("address"),
    city: formData.get("city"),
    state: formData.get("state"),
    zip_code: formData.get("zip_code"),
    default_payment_terms: formData.get("default_payment_terms"),
    default_quote_validity_days: formData.get("default_quote_validity_days"),
    default_footer_text: formData.get("default_footer_text")
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  let logoUrl = formData.get("current_logo_url")?.toString() || null;
  const logo = formData.get("logo");

  if (logo instanceof File && logo.size > 0) {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/svg+xml"];
    if (!allowedTypes.includes(logo.type)) {
      return {
        ok: false,
        message: "Envie uma logo em PNG, JPG, WEBP ou SVG."
      };
    }

    if (logo.size > 5 * 1024 * 1024) {
      return {
        ok: false,
        message: "A logo deve ter no maximo 5 MB."
      };
    }

    const extension = extensionFromFile(logo);
    const logoPath = `${user.id}/logo.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("company-assets")
      .upload(logoPath, logo, {
        contentType: logo.type,
        upsert: true
      });

    if (uploadError) {
      return {
        ok: false,
        message: "Nao foi possivel enviar a logo."
      };
    }

    logoUrl = logoPath;
  }

  const { error } = await supabase.from("company_settings").upsert(
    {
      user_id: user.id,
      ...parsed.data,
      logo_url: logoUrl
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return {
      ok: false,
      message: "Nao foi possivel salvar as configuracoes."
    };
  }

  revalidatePath("/settings");
  return {
    ok: true,
    message: "Configuracoes salvas com sucesso."
  };
}
