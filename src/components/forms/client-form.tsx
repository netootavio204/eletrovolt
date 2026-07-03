"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clientSchema, type ClientFormValues } from "@/lib/validations/client";
import type { Client } from "@/types/client";
import type { ClientActionState } from "@/app/(dashboard)/clients/actions";

type ClientFormProps = {
  action: (
    previousState: ClientActionState,
    formData: FormData
  ) => Promise<ClientActionState>;
  client?: Client;
  submitLabel: string;
};

const initialState: ClientActionState = {
  ok: false,
  message: ""
};

function fieldValue(value: string | null | undefined) {
  return value ?? "";
}

export function ClientForm({ action, client, submitLabel }: ClientFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const {
    register,
    reset,
    formState: { errors }
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: fieldValue(client?.name),
      document: fieldValue(client?.document),
      phone: fieldValue(client?.phone),
      email: fieldValue(client?.email),
      address: fieldValue(client?.address),
      city: fieldValue(client?.city),
      state: fieldValue(client?.state),
      zip_code: fieldValue(client?.zip_code),
      notes: fieldValue(client?.notes)
    }
  });

  useEffect(() => {
    if (state.ok && !client) {
      reset();
    }
  }, [client, reset, state.ok]);

  return (
    <form action={formAction} className="space-y-4">
      {client ? <input type="hidden" name="id" value={client.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Nome completo ou empresa" error={errors.name?.message} required {...register("name")} />
        <TextField label="CPF/CNPJ" error={errors.document?.message} {...register("document")} />
        <TextField label="Telefone/WhatsApp" error={errors.phone?.message} {...register("phone")} />
        <TextField label="E-mail" error={errors.email?.message} type="email" {...register("email")} />
        <TextField label="CEP" error={errors.zip_code?.message} {...register("zip_code")} />
        <TextField label="Estado" error={errors.state?.message} maxLength={2} {...register("state")} />
        <TextField label="Endereco" error={errors.address?.message} className="md:col-span-2" {...register("address")} />
        <TextField label="Cidade" error={errors.city?.message} {...register("city")} />
        <TextAreaField label="Observacoes" error={errors.notes?.message} {...register("notes")} />
      </div>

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
          {isPending ? "Salvando..." : submitLabel}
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
};

function TextAreaField({ label, error, ...props }: TextAreaFieldProps) {
  return (
    <label className="block text-sm font-medium text-slate-700 md:col-span-2">
      {label}
      <textarea
        className="ui-input min-h-24"
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
