"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { chargeTypeLabels, chargeTypeUnitLabels } from "@/lib/formatters/charge-type";
import { serviceSchema, type ServiceFormValues } from "@/lib/validations/service";
import type { ServiceActionState } from "@/app/(dashboard)/services/actions";
import type { ChargeType, Service, ServiceCategory } from "@/types/service";

type ServiceFormProps = {
  action: (
    previousState: ServiceActionState,
    formData: FormData
  ) => Promise<ServiceActionState>;
  categories: ServiceCategory[];
  service?: Service;
  submitLabel: string;
};

const initialState: ServiceActionState = {
  ok: false,
  message: ""
};

const chargeTypes = Object.keys(chargeTypeLabels) as ChargeType[];

function fieldValue(value: string | null | undefined) {
  return value ?? "";
}

function numericFieldValue(value: number | null | undefined) {
  return value === null || value === undefined ? "" : String(value);
}

export function ServiceForm({ action, categories, service, submitLabel }: ServiceFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const {
    register,
    reset,
    watch,
    formState: { errors }
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      category_id: service?.category_id ?? "",
      name: fieldValue(service?.name),
      description: fieldValue(service?.description),
      charge_type: service?.charge_type ?? "square_meter",
      unit_label: fieldValue(service?.unit_label),
      unit_price: numericFieldValue(service?.unit_price),
      material_included: service?.material_included ?? false,
      is_active: service?.is_active ?? true,
      notes: fieldValue(service?.notes)
    }
  });
  const selectedChargeType = watch("charge_type") as ChargeType;

  useEffect(() => {
    if (state.ok && !service) {
      reset({
        category_id: "",
        name: "",
        description: "",
        charge_type: "square_meter",
        unit_label: "",
        unit_price: "",
        material_included: false,
        is_active: true,
        notes: ""
      });
    }
  }, [reset, service, state.ok]);

  return (
    <form action={formAction} className="space-y-4">
      {service ? <input type="hidden" name="id" value={service.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField label="Categoria" error={errors.category_id?.message} required {...register("category_id")}>
          <option value="">Selecione</option>
          {categories.map((category) => (
            <option disabled={!category.is_active && category.id !== service?.category_id} key={category.id} value={category.id}>
              {category.name}
              {category.is_active ? "" : " (inativa)"}
            </option>
          ))}
        </SelectField>
        <TextField label="Nome do servico" error={errors.name?.message} required {...register("name")} />
        <SelectField label="Tipo de cobranca" error={errors.charge_type?.message} required {...register("charge_type")}>
          {chargeTypes.map((chargeType) => (
            <option key={chargeType} value={chargeType}>
              {chargeTypeLabels[chargeType]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Unidade"
          error={errors.unit_label?.message}
          placeholder={chargeTypeUnitLabels[selectedChargeType] ?? "unidade"}
          {...register("unit_label")}
        />
        <TextField
          label="Valor unitario"
          error={errors.unit_price?.message}
          min="0"
          step="0.01"
          type="number"
          required
          {...register("unit_price")}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
            <input className="h-4 w-4 rounded border-slate-300 text-brand-blue" type="checkbox" {...register("material_included")} />
            Material incluso
          </label>
          <label className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
            <input className="h-4 w-4 rounded border-slate-300 text-brand-blue" type="checkbox" {...register("is_active")} />
            Servico ativo
          </label>
        </div>
        <TextAreaField label="Descricao" error={errors.description?.message} {...register("description")} />
        <TextAreaField label="Observacoes" error={errors.notes?.message} {...register("notes")} />
      </div>

      {state.message ? <ActionMessage ok={state.ok} message={state.message} /> : null}

      <div className="flex justify-end">
        <button
          className="ui-button-primary w-full sm:w-auto"
          disabled={isPending || categories.length === 0}
          type="submit"
        >
          {isPending ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function ActionMessage({ ok, message }: { ok: boolean; message: string }) {
  return (
    <p className={`rounded-md border px-3 py-2 text-sm ${ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>
      {message}
    </p>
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

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  required?: boolean;
};

function SelectField({ label, error, className = "", required, children, ...props }: SelectFieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      {required ? <span className="text-red-600"> *</span> : null}
      <select
        className="ui-input"
        {...props}
      >
        {children}
      </select>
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
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <textarea
        className="ui-input min-h-24"
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
