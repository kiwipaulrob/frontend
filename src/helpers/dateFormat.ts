/**
 * Date formatting shared by the date facts shown on heroes and in the track
 * table. Everything comes from an ISO timestamp the server sent; a missing or
 * unparseable one reads as undefined so callers can leave the fact out.
 */

/** An ISO timestamp as a short locale date ("27 Nov 2026"). */
export function formatShortDate(
  value: string | null | undefined,
  locale?: string,
): string | undefined {
  const date = parseDate(value);
  if (!date) return undefined;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** An ISO timestamp as the full locale date and time ("Friday, 27 November 2026 at 20:10"). */
export function formatFullDateTime(
  value: string | null | undefined,
  locale?: string,
): string | undefined {
  const date = parseDate(value);
  if (!date) return undefined;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

function parseDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
