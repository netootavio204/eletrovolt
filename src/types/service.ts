export type ChargeType = "square_meter" | "linear_meter" | "unit" | "daily" | "manual";

export type ServiceCategory = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Service = {
  id: string;
  user_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  charge_type: ChargeType;
  unit_label: string | null;
  unit_price: number;
  material_included: boolean;
  is_active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
  service_categories?: Pick<ServiceCategory, "id" | "name" | "is_active"> | null;
};
