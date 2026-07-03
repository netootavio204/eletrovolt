export type CompanySettings = {
  id: string;
  user_id: string;
  company_name: string | null;
  responsible_name: string | null;
  phone: string | null;
  email: string | null;
  document: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  logo_url: string | null;
  default_payment_terms: string | null;
  default_quote_validity_days: number | null;
  default_footer_text: string | null;
  created_at: string;
  updated_at: string;
};
