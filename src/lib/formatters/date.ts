const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo"
});

export function formatDateBR(date: Date | string | null | undefined) {
  if (!date) {
    return "";
  }

  const value = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;

  if (Number.isNaN(value.getTime())) {
    return "";
  }

  return dateFormatter.format(value);
}
