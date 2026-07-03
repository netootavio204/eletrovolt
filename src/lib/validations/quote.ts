import { z } from "zod";
import { chargeTypeSchema } from "@/lib/validations/service";

export const discountTypeSchema = z.enum(["fixed", "percent"]);
export const quoteStatusSchema = z.enum(["draft", "sent", "under_review", "approved", "rejected", "cancelled"]);

export const quoteItemSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid().nullable().optional(),
  service_id: z.string().uuid().nullable().optional(),
  environment: z.string().trim().optional(),
  description: z.string().trim().min(1, "Informe a descricao do item."),
  charge_type: chargeTypeSchema,
  quantity: z.coerce.number("Informe uma quantidade valida.").min(0, "Quantidade invalida."),
  unit_price: z.coerce.number("Informe um valor valido.").min(0, "Valor invalido."),
  total: z.coerce.number("Informe um total valido.").min(0, "Total invalido."),
  material_included: z.coerce.boolean().default(false),
  notes: z.string().trim().optional(),
  sort_order: z.coerce.number().int().min(0).default(0)
});

export const quoteSchema = z.object({
  client_id: z.string().uuid("Selecione um cliente."),
  title: z.string().trim().min(2, "Informe o titulo do orcamento."),
  description: z.string().trim().optional(),
  work_address: z.string().trim().optional(),
  issue_date: z.string().min(1, "Informe a data de emissao."),
  valid_until: z.string().optional(),
  estimated_start_date: z.string().optional(),
  estimated_duration: z.string().trim().optional(),
  payment_terms: z.string().trim().optional(),
  client_notes: z.string().trim().optional(),
  internal_notes: z.string().trim().optional(),
  status: quoteStatusSchema.default("draft"),
  discount_type: discountTypeSchema.nullable().optional(),
  discount_value: z.coerce.number("Informe um desconto valido.").min(0, "Desconto invalido.").default(0),
  surcharge_type: discountTypeSchema.nullable().optional(),
  surcharge_value: z.coerce.number("Informe um acrescimo valido.").min(0, "Acrescimo invalido.").default(0),
  items: z.array(quoteItemSchema).min(1, "Voce precisa adicionar pelo menos um item."),
  subtotal: z.coerce.number().min(0),
  discount_amount: z.coerce.number().min(0),
  surcharge_amount: z.coerce.number().min(0),
  total: z.coerce.number().min(0)
});

export type QuoteInput = z.infer<typeof quoteSchema>;
