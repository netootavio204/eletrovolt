import { z } from "zod";

export const chargeTypeSchema = z.enum([
  "square_meter",
  "linear_meter",
  "unit",
  "daily",
  "manual"
]);

export const serviceSchema = z.object({
  category_id: z.string().uuid("Selecione uma categoria."),
  name: z.string().trim().min(2, "Informe o nome do servico."),
  description: z.string().trim().optional(),
  charge_type: chargeTypeSchema,
  unit_label: z.string().trim().optional(),
  unit_price: z.coerce.number("Informe um valor valido.").min(0, "O valor deve ser maior ou igual a zero."),
  material_included: z.coerce.boolean().default(false),
  is_active: z.coerce.boolean().default(true),
  notes: z.string().trim().optional()
});

export type ServiceInput = z.infer<typeof serviceSchema>;
export type ServiceFormValues = z.input<typeof serviceSchema>;
