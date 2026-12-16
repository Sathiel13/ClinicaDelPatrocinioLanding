const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function formatPrice(value: number | string) {
  return currency.format(Number(value));
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** Formats a `YYYY-MM-DD` date (treated as a calendar date, not a timestamp). */
export function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

export function formatShortDate(value: string) {
  return shortDateFormatter.format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

/** "Vigente hasta 31 de enero", "Del 1 dic al 31 ene", etc. */
export function formatValidity(startsAt: string | null, endsAt: string | null) {
  if (startsAt && endsAt) return `Del ${formatShortDate(startsAt)} al ${formatShortDate(endsAt)}`;
  if (endsAt) return `Vigente hasta el ${formatDate(endsAt)}`;
  if (startsAt) return `Desde el ${formatDate(startsAt)}`;
  return "Vigencia permanente";
}

/** Percentage saved, rounded, or null when there is no valid previous price. */
export function discountPercent(price: number, previous: number | null) {
  if (!previous || previous <= price) return null;
  return Math.round(((previous - price) / previous) * 100);
}
