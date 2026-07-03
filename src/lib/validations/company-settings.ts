import { z } from "zod";

export const companySettingsSchema = z.object({
  company_name: z.string().trim().min(2, "Informe o nome da empresa."),
  responsible_name: z.string().trim().min(2, "Informe o nome do responsavel."),
  phone: z.string().trim().min(8, "Informe um telefone/WhatsApp valido."),
  email: z.string().trim().email("Informe um e-mail valido."),
  document: z.string().trim().optional(),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().max(2, "Use a sigla do estado.").optional(),
  zip_code: z.string().trim().optional(),
  default_payment_terms: z.string().trim().min(2, "Informe as condicoes de pagamento."),
  default_quote_validity_days: z.coerce
    .number()
    .int("Informe um numero inteiro.")
    .min(1, "A validade deve ser de pelo menos 1 dia.")
    .max(365, "A validade maxima e de 365 dias."),
  default_footer_text: z.string().trim().min(2, "Informe o texto de rodape.")
});

export type CompanySettingsInput = z.infer<typeof companySettingsSchema>;
export type CompanySettingsFormValues = z.input<typeof companySettingsSchema>;
