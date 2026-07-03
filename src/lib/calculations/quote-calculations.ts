import type {
  DiscountType,
  QuoteCalculationItem,
  QuoteTotalInput,
  QuoteTotalResult,
  SurchargeType
} from "@/types/quote";

function normalizeMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function nonNegative(value: number | null | undefined) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, Number(value));
}

export function calculateItemTotal({
  chargeType,
  quantity,
  unitPrice,
  manualTotal
}: QuoteCalculationItem) {
  if (chargeType === "manual") {
    return normalizeMoney(nonNegative(manualTotal));
  }

  return normalizeMoney(nonNegative(quantity) * nonNegative(unitPrice));
}

export function calculateDiscount({
  subtotal,
  discountType,
  discountValue
}: {
  subtotal: number;
  discountType?: DiscountType | null;
  discountValue?: number | null;
}) {
  const safeSubtotal = nonNegative(subtotal);
  const safeDiscountValue = nonNegative(discountValue);

  if (!discountType || safeDiscountValue === 0) {
    return 0;
  }

  const discount = discountType === "percent" ? (safeSubtotal * safeDiscountValue) / 100 : safeDiscountValue;

  return normalizeMoney(Math.min(safeSubtotal, discount));
}

export function calculateSurcharge({
  subtotal,
  surchargeType,
  surchargeValue
}: {
  subtotal: number;
  surchargeType?: SurchargeType | null;
  surchargeValue?: number | null;
}) {
  const safeSubtotal = nonNegative(subtotal);
  const safeSurchargeValue = nonNegative(surchargeValue);

  if (!surchargeType || safeSurchargeValue === 0) {
    return 0;
  }

  const surcharge = surchargeType === "percent" ? (safeSubtotal * safeSurchargeValue) / 100 : safeSurchargeValue;

  return normalizeMoney(surcharge);
}

export function calculateQuoteTotal({
  items,
  discountType,
  discountValue,
  surchargeType,
  surchargeValue
}: QuoteTotalInput): QuoteTotalResult {
  const itemsTotal = items.map((item) => calculateItemTotal(item));
  const subtotal = normalizeMoney(itemsTotal.reduce((sum, total) => sum + total, 0));
  const discountAmount = calculateDiscount({ subtotal, discountType, discountValue });
  const surchargeAmount = calculateSurcharge({ subtotal, surchargeType, surchargeValue });
  const total = normalizeMoney(Math.max(0, subtotal - discountAmount + surchargeAmount));

  return {
    itemsTotal,
    subtotal,
    discountAmount,
    surchargeAmount,
    total
  };
}
