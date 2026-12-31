import { formatFullDateTime, formatShortDate } from "@/helpers/dateFormat";

/**
 * The slice of an item the date-added facts need. Structural (rather than
 * MediaItem) so summaries and fixtures that leave it out still fit.
 */
export interface DateAddedItem {
  date_added?: string | null;
}

/**
 * An item's date added as a short locale date ("17 Dec 2026"). Undefined when
 * the item carries no date, which is how provider items and older rows read.
 */
export function dateAddedLabel(
  item: DateAddedItem,
  locale?: string,
): string | undefined {
  return formatShortDate(item.date_added, locale);
}

/**
 * An item's date added with its label in front ("Added 17 Dec 2026"), for
 * hero facts where a bare date reads as an unlabeled "when?".
 */
export function dateAddedFact(
  item: DateAddedItem,
  label: string,
  locale?: string,
): string | undefined {
  const date = dateAddedLabel(item, locale);
  return date ? `${label} ${date}` : undefined;
}

/**
 * An item's date added and time in full ("Added Friday, 17 December 2026 at
 * 07:42"), for the hover tooltip on the labeled fact.
 */
export function dateAddedTooltip(
  item: DateAddedItem,
  label: string,
  locale?: string,
): string | undefined {
  const date = formatFullDateTime(item.date_added, locale);
  return date ? `${label} ${date}` : undefined;
}
