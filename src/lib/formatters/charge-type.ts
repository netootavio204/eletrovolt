import type { ChargeType } from "@/types/service";

export const chargeTypeLabels: Record<ChargeType, string> = {
  square_meter: "m²",
  linear_meter: "metro linear",
  unit: "unidade",
  daily: "diária",
  manual: "valor manual"
};

export const chargeTypeUnitLabels: Record<ChargeType, string> = {
  square_meter: "m²",
  linear_meter: "metro linear",
  unit: "unidade",
  daily: "diária",
  manual: "manual"
};

export function formatChargeType(chargeType: ChargeType) {
  return chargeTypeLabels[chargeType];
}
