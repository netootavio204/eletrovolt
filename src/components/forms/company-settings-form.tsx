"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload } from "lucide-react";
import {
  companySettingsSchema,
  type CompanySettingsFormValues
} from "@/lib/validations/company-settings";
import {
  saveCompanySettings,
  type CompanySettingsActionState
} from "@/app/(dashboard)/settings/actions";
import type { CompanySettings } from "@/types/company-settings";

type CompanySettingsFormProps = {
  settings: CompanySettings;
  logoPreviewUrl: string | null;
};

const initialState: CompanySettingsActionState = {
  ok: false,
  message: ""
};

function fieldValue(value: string | null | undefined) {
  return value ?? "";
}

export function CompanySettingsForm({ settings, logoPreviewUrl }: CompanySettingsFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(saveCompanySettings, initialState);
  const {
    register,
    formState: { errors },
    reset
  } = useForm<CompanySettingsFormValues>({
    resolver: zodResolver(companySettingsSchema),
    defaultValues: {
      company_name: fieldValue(settings.company_name),
      responsible_name: fieldValue(settings.responsible_name),
      phone: fieldValue(settings.phone),
      email: fieldValue(settings.email),
      document: fieldValue(settings.document),
      address: fieldValue(settings.address),
      city: fieldValue(settings.city),
      state: fieldValue(settings.state),
      zip_code: fieldValue(settings.zip_code),
      default_payment_terms: fieldValue(settings.default_payment_terms),
      default_quote_validity_days: settings.default_quote_validity_days ?? 15,
      default_footer_text: fieldValue(settings.default_footer_text)
    }
  });

  useEffect(() => {
    if (state.ok) {
      reset(undefined, { keepValues: true });
    }
  }, [reset, state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-6"
    >
      <input type="hidden" name="current_logo_url" value={settings.logo_url ?? ""} />
      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Identidade da empresa</h2>
          <p className="mt-1 text-sm text-slate-600">
            Estes dados serao usados como base nos documentos do PintaOS.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Nome da empresa" error={errors.company_name?.message} required {...register("company_name")} />
          <TextField label="Nome do responsavel" error={errors.responsible_name?.message} required {...register("responsible_name")} />
          <TextField label="Telefone/WhatsApp" error={errors.phone?.message} required {...register("phone")} />
          <TextField label="E-mail" error={errors.email?.message} required type="email" {...register("email")} />
          <TextField label="Documento" error={errors.document?.message} {...register("document")} />
          <TextField label="CEP" error={errors.zip_code?.message} {...register("zip_code")} />
          <TextField label="Endereco" error={errors.address?.message} className="md:col-span-2" {...register("address")} />
          <TextField label="Cidade" error={errors.city?.message} {...register("city")} />
          <TextField label="Estado" error={errors.state?.message} maxLength={2} {...register("state")} />
        </div>
      </section>

      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Logo</h2>
          <p className="mt-1 text-sm text-slate-600">
            Use PNG, JPG, WEBP ou SVG com ate 5 MB.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {logoPreviewUrl ? (
              <Image
                src={logoPreviewUrl}
                alt="Logo atual da empresa"
                width={96}
                height={96}
                className="h-full w-full object-contain"
                unoptimized
              />
            ) : (
              <Upload size={24} className="text-slate-400" aria-hidden="true" />
            )}
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Enviar nova logo
            <input
              className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700"
              name="logo"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
            />
          </label>
        </div>
      </section>

      <section className="ui-card">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-950">Padroes comerciais</h2>
          <p className="mt-1 text-sm text-slate-600">
            Estes textos serao reutilizados nos orcamentos.
          </p>
        </div>
        <div className="grid gap-4">
          <TextAreaField label="Condicoes de pagamento padrao" error={errors.default_payment_terms?.message} required {...register("default_payment_terms")} />
          <TextField label="Validade padrao do orcamento em dias" error={errors.default_quote_validity_days?.message} required type="number" min={1} max={365} {...register("default_quote_validity_days")} />
          <TextAreaField label="Texto padrao de rodape" error={errors.default_footer_text?.message} required {...register("default_footer_text")} />
        </div>
      </section>

      {state.message ? (
        <p
          className={`rounded-md border px-3 py-2 text-sm ${
            state.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          className="ui-button-primary w-full sm:w-auto"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Salvando..." : "Salvar configuracoes"}
        </button>
      </div>
    </form>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  required?: boolean;
};

function TextField({ label, error, className = "", required, ...props }: TextFieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      {required ? <span className="text-red-600"> *</span> : null}
      <input
        className="ui-input"
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}

type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  required?: boolean;
};

function TextAreaField({ label, error, required, ...props }: TextAreaFieldProps) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {required ? <span className="text-red-600"> *</span> : null}
      <textarea
        className="ui-input min-h-24"
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
