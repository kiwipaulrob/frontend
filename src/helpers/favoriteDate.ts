/**
 * The slice of an item the favorite date needs. Structural (rather than
 * MediaItem) because table rows carry the MediaItemType union, whose
 * BrowseFolder member has no favorite state.
 */
export interface FavoriteDateItem {
  favorite?: boolean | null;
  date_favorited?: string | null;
}

/**
 * A liked item's favorite date as a short locale date ("27 Nov 2026"), for
 * hero facts and the track table's favorite-date column. Undefined when the
 * item is not liked by the signed-in user or carries no date, which is how
 * provider items and unliked items read.
 */
export function favoriteDateLabel(
  item: FavoriteDateItem,
  locale?: string,
): string | undefined {
  if (item.favorite !== true) return undefined;
  return formatFavoriteDate(item.date_favorited, locale);
}

/**
 * A liked item's favorite date with its label in front ("Favorited 27 Nov
 * 2026"), for hero facts where a bare date reads as an unlabeled "when?".
 * Undefined for unliked items, exactly like favoriteDateLabel.
 */
export function favoriteDateFact(
  item: FavoriteDateItem,
  label: string,
  locale?: string,
): string | undefined {
  if (item.favorite !== true) return undefined;
  const date = formatFavoriteDate(item.date_favorited, locale);
  return date ? `${label} ${date}` : undefined;
}

/**
 * A liked item's favorite date and time in full ("Favorited Friday, 27
 * November 2026 at 20:10"), for the hover tooltip on the labeled fact and
 * the track table's favorite-date cell. Undefined for unliked items.
 */
export function favoriteDateTooltip(
  item: FavoriteDateItem,
  label: string,
  locale?: string,
): string | undefined {
  if (item.favorite !== true || !item.date_favorited) return undefined;
  const date = new Date(item.date_favorited);
  if (Number.isNaN(date.getTime())) return undefined;
  return `${label} ${new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date)}`;
}

/** An ISO timestamp as a short locale date; undefined for missing/invalid input. */
export function formatFavoriteDate(
  value: string | null | undefined,
  locale?: string,
): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
