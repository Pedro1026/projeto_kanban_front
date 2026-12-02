// A API manda datas assim: "2026-11-25T17:30:48.455558".
// Pegamos só a parte da data e montamos dd/mm/aaaa, sem depender do new Date().
export function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

// Hoje no fuso do navegador, no formato "2026-12-10" (o mesmo do <input type="date">).
// toISOString() não serve: ele usa UTC e, à noite no Brasil, já devolve o dia seguinte.
export function todayISO(): string {
  return new Date().toLocaleDateString("en-CA");
}

// "2026-12-10T23:59:00" → "2026-12-10"
export function toDateInput(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}
