import { z } from "zod";

const optionalText = z.string().trim().optional();

export const clientSchema = z
  .object({
    name: z.string().trim().min(2, "Informe o nome do cliente."),
    document: optionalText,
    phone: optionalText,
    email: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || z.string().email().safeParse(value).success, {
        message: "Informe um e-mail valido."
      }),
    address: optionalText,
    city: optionalText,
    state: z.string().trim().max(2, "Use a sigla do estado.").optional(),
    zip_code: optionalText,
    notes: optionalText
  })
  .refine((data) => Boolean(data.phone || data.email), {
    message: "Informe telefone/WhatsApp ou e-mail.",
    path: ["phone"]
  });

export type ClientInput = z.infer<typeof clientSchema>;
export type ClientFormValues = z.input<typeof clientSchema>;
