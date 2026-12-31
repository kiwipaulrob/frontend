# Upstream-ready PR write-ups — `kiwipaulrob/frontend`

Comprehensive notes for the Music Assistant feature branches kept in this fork.
Each branch is rebased on current upstream and tested; nothing has been pushed upstream.
The same write-ups were used for the (now closed) draft PRs listed beside each entry.

**Status (2027-01-01):** branches rebased onto upstream (frontend main b0db2a1e); the lint/CI findings
seen on the closed draft PRs were fixed on the branches (ruff format/imports, mypy test
typing, `check_method_order`, regenerated `en.json`, the duplicated artist-bio template).
Server branches that use new model fields stay red on upstream CI until the companion
models PR merges first (CI installs the released models package, not the branch).

---

## 1. Show a liked item's favourite date

- **Branch:** `feat/favorite-date-display`
- **pr 3881 (closed draft)**

## What does this implement/fix?

Shows a liked item's favourite date on its page and in track listings — in the hero facts (album, artist, track) and as a track-table column, with a full date/time tooltip.

**Companion server PR:** music-assistant/server#9631 · **model**: music-assistant/models#560.

## How to review

- `src/helpers/favoriteDate.ts` (+`.test.ts`) — formatting helper (`favoriteDateLabel`).
- `src/components/{album/AlbumHero,artist/ArtistHero,track/TrackHero}.vue` — hero fact.
- `src/components/track-table/{TrackTableHeader,TrackTableRow}.vue`, `trackTableColumns.ts` (+ test) — the column.
- `src/plugins/api/interfaces.ts`, `src/translations/en.json` — the `date_favorited` field and labels.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] `pytest`/vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/helpers/favoriteDate.test.ts src/components/track-table/trackTableColumns.test.ts
```
18 passed.

---

## 2. Manage and filter library playlists by folder

- **Branch:** `feat/playlist-folders`
- **pr 3882 (closed draft)**

## What does this implement/fix?

Manages and filters library playlists by folder in the UI: the playlist folder filter offered in the Filters panel, and creating/moving playlists in folders.

**Companion server PR:** music-assistant/server#9632 · **model**: music-assistant/models#561.

## How to review

- `src/helpers/playlist_folders.ts` (+ test) — folder helpers.
- `src/composables/useListingFilters.ts` (+ test) — the folder filter in the Filters panel.
- playlist management UI — setting/clearing a folder on a library playlist.

## Types of changes

- [x] New feature (non-breaking change which adds functionality) — `new-feature`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/helpers/playlist_folders.test.ts tests/composables/useListingFilters.test.ts
```
7 passed.

---

## 3. Add metadata rules to the smart playlist builder

- **Branch:** `feat/smart-metadata-rules`
- **pr 3883 (closed draft)**

## What does this implement/fix?

Adds the metadata rules (the new rule fields) to the smart playlist builder form, so a user can build rules on them.

**Companion server PR:** smart-metadata-server (smart playlist metadata bounds).

## How to review

- `src/composables/smart_playlist/useSmartPlaylistRulesForm.ts` (+ test) — the new rule inputs and their plumbing.
- Rule labels in translations.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run tests/composables/smart_playlist/useSmartPlaylistRulesForm.test.ts
```
10 passed.

---

## 4. Show and set star ratings on detail pages and in track listings

- **Branch:** `feat/star-rating`
- **pr 3884 (closed draft)**

## What does this implement/fix?

Shows and sets per-user star ratings on detail pages and in track listings.

**Companion server PR:** user-rating-server (`music/ratings/set_item`) · **model**: `FavoriteUpdate.rating`.

## How to review

- `src/helpers/rating.ts` (+ test) — rating conversion/normalization helpers.
- Hero/detail components — showing and setting the star rating.
- `track-table` — the rating column in listings.
- `plugins/api/interfaces.ts`, `translations/en.json`.

## Types of changes

- [x] New feature (non-breaking change which adds functionality) — `new-feature`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/components/track-table/trackTableColumns.test.ts src/helpers/rating.test.ts
```
18 passed.

---

## 5. Add inline artist biography row to track details page

- **Branch:** `feat/track-artist-bio`
- **pr 3885 (closed draft)**

## What does this implement/fix?

Adds an inline artist biography row to the track details page, so the artist story is visible while on a track.

## How to review

- `src/views/TrackDetails.vue` — the biography block.
- Related helpers/API types.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes (no new tests; existing TrackDetails tests pass).
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

---

## 6. Add Follow Now Playing toggle to Track Details

- **Branch:** `feat/track-details-follow`
- **pr 3886 (closed draft)**

## What does this implement/fix?

Adds a "Follow Now Playing" toggle to Track Details: when enabled the track page follows whatever the active player is playing.

## How to review

- `src/store` watch on `activePlayer?.current_media?.uri` driving `followPlaying`.
- `src/views/TrackDetails.vue` — toggle + follow logic.

## Types of changes

- [x] New feature (non-breaking change which adds functionality) — `new-feature`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

---

## 7. Add an In your playlists row to the track page

- **Branch:** `feat/track-playlists-row`
- **pr 3887 (closed draft)**

## What does this implement/fix?

Adds an "In your playlists" row to the track page, listing the library playlists this track belongs to (from the server's `music/playlists/track_playlists`).

**Companion server PR:** music-assistant/server#9633 (track_playlists reverse lookup).

## How to review

- `src/components/track/trackData.ts` (+ test) and `tests/composables/useTrackRowData.test.ts` — the row data.
- `src/views/TrackDetails.vue` (+ test) — rendering the row.
- API interfaces for the new command.

## Types of changes

- [x] New feature (non-breaking change which adds functionality) — `new-feature`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/components/track/trackData.test.ts tests/components/track/trackRows.test.ts tests/composables/useTrackRowData.test.ts tests/views/TrackDetails.test.ts
```
27 passed.

---

## 8. Show play counts in track listings and on album/artist/playlist pages

- **Branch:** `feat/track-play-count-row`
- **pr 3888 (closed draft)**

## What does this implement/fix?

Shows play counts in track listings and on album/artist/playlist pages.

**Companion server PR:** music-assistant/server#9636 · **model**: music-assistant/models#562.

## How to review

- `src/components/track/trackData.ts` — `trackPlayCountLabel`.
- `src/components/track-table/*` — the play-count column in listings.
- `src/components/{album/AlbumHero,artist/ArtistHero,playlist/PlaylistHero}.vue` — the totals.
- `tests/components/track/TrackHero.test.ts`, `trackTableColumns.test.ts`.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `pre-commit run --all-files` passes.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] The companion server PR is linked.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/components/track-table/trackTableColumns.test.ts tests/components/track/TrackHero.test.ts
```
17 passed.


---

## 9. Offer the playing item's like and star rating where it plays

- **Branch:** `feat/now-playing-rating` — the entries (3aa31336), then the like state follow-up (3eb20264) that makes the top menu and the heart share the player's favorite state

## What does this implement/fix?

While a track is playing, the queue-row menu and the player ⋮ menu had no favorite toggle or star rating, and the now-playing view showed no stars — you had to open the track's detail page first.

- `helpers/favorites.ts` — `getFavoriteMenuItems(item)`: a single like/unlike entry (a dislike is replaced by the like), gated on library write scope; the server resolves the library copy of a provider item itself.
- `helpers/rating.ts` — `ratingMenuSubItems(current, apply)` and `getRatingMenuItems(item)`: a `Rating` submenu with 5→1 stars and Clear, ticking the rating the item currently shows.
- `helpers/queue_item_menu_items.ts` (fullscreen queue-row menu) and `helpers/player_menu_items.ts` (player ⋮ menu, queue context) include those entries for the playing item.
- `layouts/default/ItemContextMenu.vue` — the library context menu's flat star entries become the same `Rating` submenu; they used translation keys (`star`, `stars`, `clear_rating`) that `en.json` never carried.
- `layouts/default/PlayerOSD/NowPlayingRating.vue` — the playing item's stars under the artist line in the fullscreen now-playing, editable in place and kept in step with `FAVORITE_UPDATED`.

## How to review

- The two new helpers are shared by the three menus, so the entries look and behave the same everywhere.
- `translations/en.json` — adds `rating_star_one`; existing `rating_stars` / `rating_clear` / `favorites_add` / `favorites_remove` are reused.
- `tests/helpers/queue_item_menu_items.test.ts`, `tests/helpers/player_menu_items.test.ts` — like/unlike, rating tick, set-rating call, and the queue-menu-only scope.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `oxlint`, `eslint`, `prettier`, `vue-tsc --noEmit` pass.
- [x] vitest passes, and tests have been added/updated where applicable.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run tests/helpers/queue_item_menu_items.test.ts tests/helpers/player_menu_items.test.ts
```
76 passed.


---

## 10. Show when a playlist was added in its header

- **Branch:** `feat/playlist-date-added`

## What does this implement/fix?

A playlist's header said "Playlist · 404 tracks · 24 h 14 min" with no hint of when it got there. It now reads "Playlist · 404 tracks · 24 h 14 min · Added 17 Dec 2026" with the full date and time on hover.

The server already sends `date_added` on a playlist (from `playlists.timestamp_added`), and the frontend `MediaItem` type already declares it, so this is a frontend-only change.

## How to review

- `helpers/dateFormat.ts` — `formatShortDate` / `formatFullDateTime`, the date formatting the favourite-date facts and the new added date share.
- `helpers/favoriteDate.ts` — uses the shared formatters (behaviour unchanged).
- `helpers/dateAdded.ts` — `dateAddedLabel` / `dateAddedFact` / `dateAddedTooltip`, mirroring the favourite-date helpers.
- `components/playlist/PlaylistHero.vue` — the facts line appends the labelled date, omitted when the playlist carries none.
- `translations/en.json` — adds `added: "Added"`.
- `helpers/dateAdded.test.ts` — the helpers.

## Types of changes

- [x] Enhancement to an existing feature — `enhancement`

## Checklist

- [x] The code change is tested and works locally.
- [x] `oxlint`, `eslint`, `prettier`, `vue-tsc --noEmit` pass.
- [x] vitest passes, and tests have been added.
- [x] I have read and complied with the project's [AI Policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) for any AI-assisted contributions.

## Testing

```
pnpm vitest run src/helpers/dateAdded.test.ts src/helpers/favoriteDate.test.ts
```
```
15 passed.
```
