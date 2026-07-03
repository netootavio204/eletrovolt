import type { ChargeType } from "@/types/service";
import type { Client } from "@/types/client";
import type { Service, ServiceCategory } from "@/types/service";

export type DiscountType = "fixed" | "percent";
export type SurchargeType = "fixed" | "percent";
export type QuoteStatus = "draft" | "sent" | "under_review" | "approved" | "rejected" | "cancelled" | "converted";
export type WorkOrderStatus = "open" | "scheduled" | "in_progress" | "paused" | "finished" | "cancelled";

export type QuoteCalculationItem = {
  chargeType: ChargeType;
  quantity?: number | null;
  unitPrice?: number | null;
  manualTotal?: number | null;
};

export type QuoteTotalInput = {
  items: QuoteCalculationItem[];
  discountType?: DiscountType | null;
  discountValue?: number | null;
  surchargeType?: SurchargeType | null;
  surchargeValue?: number | null;
};

export type QuoteTotalResult = {
  itemsTotal: number[];
  subtotal: number;
  discountAmount: number;
  surchargeAmount: number;
  total: number;
};

export type Quote = {
  id: string;
  user_id: string;
  client_id: string;
  quote_number: string;
  title: string;
  description: string | null;
  work_address: string | null;
  issue_date: string;
  valid_until: string | null;
  estimated_start_date: string | null;
  estimated_duration: string | null;
  payment_terms: string | null;
  client_notes: string | null;
  internal_notes: string | null;
  status: QuoteStatus;
  subtotal: number;
  discount_type: DiscountType | null;
  discount_value: number;
  discount_amount: number;
  surcharge_type: SurchargeType | null;
  surcharge_value: number;
  surcharge_amount: number;
  total: number;
  approved_at: string | null;
  rejected_at: string | null;
  created_at: string;
  updated_at: string;
  clients?: Client | null;
};

export type QuoteItem = {
  id: string;
  user_id: string;
  quote_id: string;
  category_id: string | null;
  service_id: string | null;
  environment: string | null;
  description: string;
  charge_type: ChargeType;
  quantity: number;
  unit_price: number;
  total: number;
  material_included: boolean;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  service_categories?: Pick<ServiceCategory, "id" | "name"> | null;
  services?: Pick<Service, "id" | "name"> | null;
};

export type QuoteWithItems = Quote & {
  quote_items: QuoteItem[];
};

export type WorkOrder = {
  id: string;
  user_id: string;
  quote_id: string | null;
  client_id: string;
  work_order_number: string;
  title: string;
  description: string | null;
  work_address: string | null;
  planned_start_date: string | null;
  planned_end_date: string | null;
  real_start_date: string | null;
  real_end_date: string | null;
  responsible_name: string | null;
  team_notes: string | null;
  status: WorkOrderStatus;
  client_notes: string | null;
  internal_notes: string | null;
  total: number;
  created_at: string;
  updated_at: string;
  clients?: Client | null;
  quotes?: Pick<Quote, "id" | "quote_number" | "status" | "title"> | null;
};

export type WorkOrderItem = {
  id: string;
  user_id: string;
  work_order_id: string;
  quote_item_id: string | null;
  category_id: string | null;
  service_id: string | null;
  environment: string | null;
  description: string;
  charge_type: ChargeType;
  quantity: number;
  unit_price: number;
  total: number;
  material_included: boolean;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  service_categories?: Pick<ServiceCategory, "id" | "name"> | null;
  services?: Pick<Service, "id" | "name"> | null;
};

export type WorkOrderWithItems = WorkOrder & {
  work_order_items: WorkOrderItem[];
};
