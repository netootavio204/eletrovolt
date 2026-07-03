const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

export function formatCurrencyBRL(value: number | null | undefined) {
  return brlFormatter.format(Number.isFinite(value) ? Number(value) : 0);
}
