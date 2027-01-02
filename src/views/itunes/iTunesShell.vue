<template>
  <div class="itunes-window">
    <div class="itunes-toolbar">
      <div class="itunes-toolbar-left">
        <div class="itunes-lights" aria-hidden="true">
          <span class="itunes-light itunes-light--red"></span>
          <span class="itunes-light itunes-light--yellow"></span>
          <span class="itunes-light itunes-light--green"></span>
        </div>
        <span class="itunes-library-title">{{ $t("itunes_music") }}</span>
        <div class="itunes-tabs" role="tablist">
          <button
            class="itunes-tab"
            :class="{ 'itunes-tab--active': view === 'songs' }"
            type="button"
            role="tab"
            :aria-selected="view === 'songs'"
            @click="view = 'songs'"
          >
            {{ $t("itunes_songs") }}
          </button>
          <button
            class="itunes-tab"
            :class="{ 'itunes-tab--active': view === 'albums' }"
            type="button"
            role="tab"
            :aria-selected="view === 'albums'"
            @click="view = 'albums'"
          >
            {{ $t("itunes_albums") }}
          </button>
          <button
            class="itunes-tab"
            :class="{ 'itunes-tab--active': view === 'artists' }"
            type="button"
            role="tab"
            :aria-selected="view === 'artists'"
            @click="view = 'artists'"
          >
            {{ $t("itunes_artists") }}
          </button>
        </div>
      </div>
      <div class="itunes-toolbar-center">
        <iTunesLcd
          :title="lcdTitle"
          :subtitle="lcdSubtitle"
          :elapsed="elapsed"
          :duration="duration"
          :playing="playing"
          :disabled="!playerId"
          :volume="activePlayer?.volume_level ?? null"
          :players="players"
          :active-player-id="playerId"
          :up-next-open="upNextOpen"
          @play-pause="playPause"
          @previous="previous"
          @next="next"
          @seek="seek"
          @volume="setVolume"
          @select-player="selectPlayer"
          @toggle-up-next="upNextOpen = !upNextOpen"
        />
      </div>
      <div class="itunes-toolbar-right">
        <input
          v-model="search"
          class="itunes-search"
          type="search"
          :placeholder="$t('itunes_search_library')"
          :aria-label="$t('itunes_search_library')"
        />
      </div>
    </div>

    <div class="itunes-body">
      <iTunesSidebar
        :rows="sidebarRows"
        :expanded="expanded"
        :source-kind="sourceKind"
        :active-key="activePlaylistKey"
        :loaded="playlistsLoaded"
        :get-info-disabled="getInfoTarget === null"
        @select-library="selectLibrary"
        @select-favorites="selectFavorites"
        @toggle-folder="toggleFolder"
        @select-playlist="selectPlaylist"
        @navigate="navigate"
        @open-get-info="getInfoOpen = true"
      />

      <main class="itunes-main">
        <div v-if="view === 'songs'" class="itunes-songs" :style="columnStyle">
          <div class="itunes-table-head" role="row">
            <div
              v-for="col in columns"
              :key="col.key"
              class="itunes-head-cell"
              :class="[
                { 'itunes-head-cell--sorted': sortedColumnKey === col.key },
                {
                  'itunes-head-cell--right':
                    col.align === 'right' || col.align === 'center',
                },
              ]"
              role="columnheader"
              :title="
                col.sortable
                  ? $t('itunes_sort_by', { column: $t(col.labelKey) })
                  : ''
              "
              @click="sortBy(col)"
            >
              <span>{{ $t(col.labelKey) }}</span>
              <span
                v-if="sortedColumnKey === col.key"
                class="itunes-sort-glyph"
                aria-hidden="true"
              >
                {{ currentSortDirection === "asc" ? "▲" : "▼" }}
              </span>
            </div>
          </div>
          <div v-if="loading && tracks.length === 0" class="itunes-empty">
            {{ $t("itunes_loading") }}
          </div>
          <div v-else-if="tracks.length === 0" class="itunes-empty">
            {{ $t("itunes_no_tracks") }}
          </div>
          <div
            v-else
            ref="scrollerRef"
            class="itunes-table-body"
            tabindex="0"
            role="grid"
            :aria-label="$t('itunes_songs')"
            @scroll="onScroll"
            @keydown.enter="playSelected"
          >
            <div
              v-for="(track, index) in displayTracks"
              :key="track.uri || `${track.provider}-${track.item_id}`"
              class="itunes-row"
              :class="{ 'itunes-row--selected': index === selectedIndex }"
              role="row"
              @click="selectedIndex = index"
              @dblclick="playTrack(track)"
            >
              <div class="itunes-cell itunes-cell--right itunes-cell--muted">
                {{ track.track_number || "" }}
              </div>
              <div class="itunes-cell itunes-cell--title">{{ track.name }}</div>
              <div class="itunes-cell itunes-cell--right itunes-cell--muted">
                {{ formatTime(track.duration) }}
              </div>
              <div class="itunes-cell">{{ trackArtists(track) }}</div>
              <div class="itunes-cell itunes-cell--muted">
                {{ trackAlbum(track) }}
              </div>
              <div class="itunes-cell itunes-cell--muted">
                {{ trackGenre(track) }}
              </div>
              <div class="itunes-cell itunes-cell--right itunes-cell--muted">
                {{ trackYear(track) }}
              </div>
              <div v-if="showComposer" class="itunes-cell itunes-cell--muted">
                {{ trackComposer(track) }}
              </div>
              <div class="itunes-cell itunes-cell--center">
                {{ track.favorite === true ? "♥" : "" }}
              </div>
            </div>
            <div v-if="loading" class="itunes-upnext-empty">
              {{ $t("itunes_loading") }}
            </div>
          </div>
        </div>

        <div v-else class="itunes-coming-soon">
          <span>
            {{ view === "albums" ? $t("itunes_albums") : $t("itunes_artists") }}
          </span>
          <span>{{ $t("itunes_phase_two") }}</span>
          <button
            class="itunes-tab"
            type="button"
            @click="navigate(view === 'albums' ? '/albums' : '/artists')"
          >
            {{ $t("itunes_open_in_library") }}
          </button>
        </div>
      </main>

      <iTunesUpNext
        v-if="upNextOpen"
        :items="upNextItems"
        :loading="upNextLoading"
        @play="playQueueIndex"
      />
    </div>

    <div class="itunes-statusbar">
      <span>{{ statusText }}</span>
      <span class="itunes-statusbar-spacer"></span>
      <label>
        <input v-model="showComposer" type="checkbox" />
        <span>{{ $t("itunes_composer") }}</span>
      </label>
    </div>

    <iTunesGetInfo
      v-if="getInfoOpen"
      :track="getInfoTarget"
      @close="getInfoOpen = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { playMedia } from "@/helpers/play_media";
import { resolveQueueTiming } from "@/helpers/activeElapsedTime";
import { computeElapsedTime } from "@/helpers/elapsed";
import {
  buildPlaylistSidebar,
  flattenPlaylistSidebar,
  formatTime,
  queueItemSubtitle,
  trackAlbum,
  trackArtists,
  trackComposer,
  trackGenre,
  trackYear,
} from "@/helpers/itunes";
import { isSelectablePlayer } from "@/helpers/players";
import api from "@/plugins/api";
import {
  PlaybackState,
  SortDirection,
  SortField,
  type Playlist,
  type PlaylistFolder,
  type QueueItem,
  type Track,
} from "@/plugins/api/interfaces";
import { $t } from "@/plugins/i18n";
import { store } from "@/plugins/store";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import iTunesGetInfo from "./iTunesGetInfo.vue";
import iTunesLcd from "./iTunesLcd.vue";
import iTunesSidebar from "./iTunesSidebar.vue";
import iTunesUpNext from "./iTunesUpNext.vue";
import "./itunes.css";

const PAGE_SIZE = 500;
const router = useRouter();

interface ColumnDef {
  key: string;
  labelKey: string;
  width: string;
  sortField?: SortField;
  align?: "right" | "center";
  sortable: boolean;
}

/* ---- view state --------------------------------------------------------- */

const view = ref<"songs" | "albums" | "artists">("songs");
const search = ref("");
const showComposer = ref(false);
const sourceKind = ref<"library" | "favorites" | "playlist">("library");
const activePlaylist = ref<Playlist | null>(null);
const sortField = ref<SortField>(SortField.NAME);
const sortDir = ref<SortDirection>(SortDirection.ASC);
const composerSort = ref<"asc" | "desc" | null>(null);
const tracks = ref<Track[]>([]);
const loading = ref(false);
const exhausted = ref(false);
const totalCount = ref<number | null>(null);
const selectedIndex = ref(-1);
const scrollerRef = ref<HTMLElement | null>(null);

/* ---- columns ------------------------------------------------------------ */

const columns = computed<ColumnDef[]>(() => {
  const base: ColumnDef[] = [
    {
      key: "number",
      labelKey: "itunes_col_number",
      width: "30px",
      sortField: SortField.TRACK_NUMBER,
      align: "right",
      sortable: true,
    },
    {
      key: "name",
      labelKey: "itunes_col_name",
      width: "minmax(160px, 2fr)",
      sortField: SortField.NAME,
      sortable: true,
    },
    {
      key: "time",
      labelKey: "itunes_col_time",
      width: "54px",
      sortField: SortField.DURATION,
      align: "right",
      sortable: true,
    },
    {
      key: "artist",
      labelKey: "itunes_col_artist",
      width: "minmax(90px, 1fr)",
      sortField: SortField.ARTIST_NAME,
      sortable: true,
    },
    {
      key: "album",
      labelKey: "itunes_col_album",
      width: "minmax(90px, 1fr)",
      sortField: SortField.ALBUM_NAME,
      sortable: true,
    },
    {
      key: "genre",
      labelKey: "itunes_col_genre",
      width: "minmax(66px, 0.7fr)",
      sortable: false,
    },
    {
      key: "year",
      labelKey: "itunes_col_year",
      width: "44px",
      sortField: SortField.YEAR,
      align: "right",
      sortable: true,
    },
  ];
  if (showComposer.value) {
    base.push({
      key: "composer",
      labelKey: "itunes_col_composer",
      width: "minmax(90px, 0.9fr)",
      sortable: true,
    });
  }
  base.push({
    key: "favorite",
    labelKey: "itunes_col_favorite",
    width: "26px",
    align: "center",
    sortable: false,
  });
  return base;
});

const columnStyle = computed(() => ({
  "--itunes-columns": columns.value.map((column) => column.width).join(" "),
}));

const sortedColumnKey = computed(() => {
  if (composerSort.value) return "composer";
  return (
    columns.value.find((column) => column.sortField === sortField.value)?.key ??
    ""
  );
});

const currentSortDirection = computed(() =>
  composerSort.value ? composerSort.value : sortDir.value,
);

const displayTracks = computed(() => {
  if (!composerSort.value) return tracks.value;
  const direction = composerSort.value === "asc" ? 1 : -1;
  return [...tracks.value].sort(
    (a, b) =>
      direction *
      trackComposer(a).localeCompare(trackComposer(b), undefined, {
        sensitivity: "base",
      }),
  );
});

function sortBy(col: ColumnDef): void {
  if (!col.sortable) return;
  if (col.key === "composer") {
    composerSort.value = composerSort.value === "asc" ? "desc" : "asc";
    selectedIndex.value = -1;
    return;
  }
  if (!col.sortField) return;
  composerSort.value = null;
  if (sortField.value === col.sortField) {
    sortDir.value =
      sortDir.value === SortDirection.ASC
        ? SortDirection.DESC
        : SortDirection.ASC;
  } else {
    sortField.value = col.sortField;
    sortDir.value = SortDirection.ASC;
  }
}

/* ---- sidebar playlists -------------------------------------------------- */

const folders = ref<PlaylistFolder[]>([]);
const playlists = ref<Playlist[]>([]);
const playlistsLoaded = ref(false);
const expanded = ref<Set<number>>(new Set());

const sidebarRows = computed(() =>
  flattenPlaylistSidebar(
    buildPlaylistSidebar(folders.value, playlists.value),
    expanded.value,
  ),
);

const activePlaylistKey = computed(() =>
  activePlaylist.value
    ? `playlist-${activePlaylist.value.provider}-${activePlaylist.value.item_id}`
    : null,
);

async function loadSidebar(): Promise<void> {
  try {
    const folderList = await api.getPlaylistFolders();
    const allPlaylists: Playlist[] = [];
    let offset = 0;
    for (;;) {
      const page = await api.getLibraryPlaylists(
        undefined,
        undefined,
        PAGE_SIZE,
        offset,
      );
      allPlaylists.push(...page);
      if (page.length < PAGE_SIZE || allPlaylists.length >= 5000) break;
      offset += page.length;
    }
    folders.value = folderList;
    playlists.value = allPlaylists;
    expanded.value = new Set(
      folderList
        .filter((folder) => folder.parent_id === null)
        .map((folder) => folder.item_id),
    );
  } catch (err) {
    console.error("Failed to load iTunes playlists", err);
  } finally {
    playlistsLoaded.value = true;
  }
}

function toggleFolder(folderId: number): void {
  const next = new Set(expanded.value);
  if (next.has(folderId)) next.delete(folderId);
  else next.add(folderId);
  expanded.value = next;
}

function selectLibrary(): void {
  sourceKind.value = "library";
  activePlaylist.value = null;
  view.value = "songs";
}

function selectFavorites(): void {
  sourceKind.value = "favorites";
  activePlaylist.value = null;
  view.value = "songs";
}

function selectPlaylist(playlist: Playlist): void {
  sourceKind.value = "playlist";
  activePlaylist.value = playlist;
  view.value = "songs";
}

function navigate(path: string): void {
  void router.push(path);
}

/* ---- tracks ------------------------------------------------------------- */

let loadSeq = 0;

async function loadTracks(reset: boolean): Promise<void> {
  if (!reset && (loading.value || exhausted.value)) return;
  const seq = reset ? ++loadSeq : loadSeq;
  loading.value = true;
  const offset = reset ? 0 : tracks.value.length;
  const searchArg = search.value.trim() || undefined;
  try {
    let page: Track[];
    if (sourceKind.value === "playlist" && activePlaylist.value) {
      page = (await api.getPlaylistTracks(
        activePlaylist.value.item_id,
        activePlaylist.value.provider,
        undefined,
        undefined,
        searchArg,
        PAGE_SIZE,
        offset,
        sortField.value,
        sortDir.value,
      )) as Track[];
    } else {
      const favorite = sourceKind.value === "favorites" ? true : undefined;
      page = await api.getLibraryTracks(
        favorite,
        searchArg,
        PAGE_SIZE,
        offset,
        sortField.value,
        sortDir.value,
      );
    }
    if (seq !== loadSeq) return;
    if (reset) {
      tracks.value = page;
      selectedIndex.value = -1;
      exhausted.value = page.length < PAGE_SIZE;
      scrollerRef.value?.scrollTo({ top: 0 });
    } else {
      tracks.value = [...tracks.value, ...page];
      exhausted.value = page.length < PAGE_SIZE;
    }
  } catch (err) {
    console.error("Failed to load iTunes tracks", err);
    if (seq === loadSeq) exhausted.value = true;
  } finally {
    if (seq === loadSeq) loading.value = false;
  }
}

async function refreshTotal(): Promise<void> {
  if (sourceKind.value === "playlist") {
    totalCount.value = null;
    return;
  }
  try {
    totalCount.value = await api.getLibraryTracksCount(
      sourceKind.value === "favorites",
    );
  } catch {
    totalCount.value = null;
  }
}

let searchTimer: number | undefined;

function reload(): void {
  void refreshTotal();
  void loadTracks(true);
}

watch([sourceKind, activePlaylist], reload);
watch([sortField, sortDir], () => void loadTracks(true));
watch(search, () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(reload, 350);
});

const selectedTrack = computed<Track | null>(
  () => displayTracks.value[selectedIndex.value] ?? null,
);

function onScroll(): void {
  const el = scrollerRef.value;
  if (!el || loading.value || exhausted.value) return;
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 300) {
    void loadTracks(false);
  }
}

function playTrack(track: Track): void {
  void playMedia(track);
}

function playSelected(): void {
  if (selectedTrack.value) playTrack(selectedTrack.value);
}

/* ---- transport ---------------------------------------------------------- */

const activePlayer = computed(() => store.activePlayer);
const playerId = computed(() => activePlayer.value?.player_id ?? null);
const queue = computed(() => store.activePlayerQueue);
const currentItem = computed<QueueItem | null>(
  () => queue.value?.current_item ?? null,
);
const playing = computed(
  () => activePlayer.value?.playback_state === PlaybackState.PLAYING,
);

const players = computed(() =>
  Object.values(api.players)
    .filter((player) => isSelectablePlayer(player))
    .map((player) => ({ player_id: player.player_id, name: player.name })),
);

const lcdTitle = computed(() => currentItem.value?.name ?? "");
const lcdSubtitle = computed(() => queueItemSubtitle(currentItem.value));
const duration = computed(() => currentItem.value?.duration ?? null);

const nowTick = ref(0);
let tickTimer: number | undefined;

const elapsed = computed(() => {
  void nowTick.value;
  const timing = resolveQueueTiming();
  if (!timing) return 0;
  const value = computeElapsedTime(
    timing.elapsedTime,
    timing.lastUpdated,
    timing.playbackState,
    timing.playbackSpeed,
  );
  return Math.max(0, value ?? 0);
});

function playPause(): void {
  if (playerId.value) void api.playerCommandPlayPause(playerId.value);
}

function previous(): void {
  if (playerId.value) void api.playerCommandPrevious(playerId.value);
}

function next(): void {
  if (playerId.value) void api.playerCommandNext(playerId.value);
}

function seek(seconds: number): void {
  if (queue.value) void api.queueCommandSeek(queue.value.queue_id, seconds);
}

function setVolume(level: number): void {
  if (playerId.value) void api.playerCommandVolumeSet(playerId.value, level);
}

function selectPlayer(id: string): void {
  if (id) store.activePlayerId = id;
}

/* ---- Up Next ------------------------------------------------------------ */

const upNextOpen = ref(false);
const upNextItems = ref<QueueItem[]>([]);
const upNextLoading = ref(false);

async function loadUpNext(): Promise<void> {
  const activeQueue = queue.value;
  if (!activeQueue) {
    upNextItems.value = [];
    return;
  }
  upNextLoading.value = true;
  try {
    const start = (activeQueue.current_index ?? -1) + 1;
    upNextItems.value = await api.getPlayerQueueItems(
      activeQueue.queue_id,
      25,
      start,
    );
  } catch (err) {
    console.error("Failed to load Up Next", err);
    upNextItems.value = [];
  } finally {
    upNextLoading.value = false;
  }
}

watch(upNextOpen, (open) => {
  if (open) void loadUpNext();
});

watch(currentItem, () => {
  if (upNextOpen.value) void loadUpNext();
});

function playQueueIndex(index: number): void {
  if (queue.value) {
    void api.queueCommandPlayIndex(queue.value.queue_id, index);
  }
}

/* ---- Get Info ----------------------------------------------------------- */

const getInfoOpen = ref(false);

const getInfoTarget = computed<Track | null>(
  () =>
    selectedTrack.value ??
    (currentItem.value?.media_item as Track | null | undefined) ??
    null,
);

/* ---- status line -------------------------------------------------------- */

const statusText = computed(() => {
  const loaded = tracks.value.length;
  const total = totalCount.value;
  const songs = $t("itunes_songs").toLowerCase();
  if (sourceKind.value === "playlist" && activePlaylist.value) {
    return `${activePlaylist.value.name} — ${loaded} ${songs}`;
  }
  return total !== null
    ? `${loaded} / ${total} ${songs}`
    : `${loaded} ${songs}`;
});

/* ---- lifecycle ---------------------------------------------------------- */

onMounted(() => {
  void loadSidebar();
  reload();
  tickTimer = window.setInterval(() => {
    nowTick.value++;
  }, 500);
});

onBeforeUnmount(() => {
  window.clearInterval(tickTimer);
  window.clearTimeout(searchTimer);
});
</script>
