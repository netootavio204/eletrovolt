"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema, type CategoryFormValues } from "@/lib/validations/category";
import type { CategoryActionState } from "@/app/(dashboard)/categories/actions";
import type { ServiceCategory } from "@/types/service";

type CategoryFormProps = {
  action: (
    previousState: CategoryActionState,
    formData: FormData
  ) => Promise<CategoryActionState>;
  category?: ServiceCategory;
  submitLabel: string;
};

const initialState: CategoryActionState = {
  ok: false,
  message: ""
};

function fieldValue(value: string | null | undefined) {
  return value ?? "";
}

export function CategoryForm({ action, category, submitLabel }: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const {
    register,
    reset,
    formState: { errors }
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: fieldValue(category?.name),
      description: fieldValue(category?.description),
      is_active: category?.is_active ?? true
    }
  });

  useEffect(() => {
    if (state.ok && !category) {
      reset({ name: "", description: "", is_active: true });
    }
  }, [category, reset, state.ok]);

  return (
    <form action={formAction} className="space-y-4">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Nome da categoria" error={errors.name?.message} required {...register("name")} />
        <label className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 md:self-end">
          <input className="h-4 w-4 rounded border-slate-300 text-brand-blue" type="checkbox" {...register("is_active")} />
          Categoria ativa
        </label>
        <TextAreaField label="Descricao" error={errors.description?.message} {...register("description")} />
      </div>

      {state.message ? <ActionMessage ok={state.ok} message={state.message} /> : null}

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
