<template>
  <aside class="itunes-sidebar">
    <div class="itunes-sidebar-scroll">
      <div class="itunes-sidebar-heading">{{ $t("itunes_library") }}</div>
      <button
        class="itunes-sidebar-row"
        :class="{ 'itunes-sidebar-row--active': sourceKind === 'library' }"
        type="button"
        @click="$emit('selectLibrary')"
      >
        <span class="itunes-sidebar-label">{{ $t("itunes_music") }}</span>
      </button>
      <button
        class="itunes-sidebar-row"
        type="button"
        @click="$emit('navigate', '/podcasts')"
      >
        <span class="itunes-sidebar-label">{{ $t("podcasts") }}</span>
      </button>
      <button
        class="itunes-sidebar-row"
        type="button"
        @click="$emit('navigate', '/audiobooks')"
      >
        <span class="itunes-sidebar-label">{{ $t("audiobooks") }}</span>
      </button>
      <button
        class="itunes-sidebar-row"
        type="button"
        @click="$emit('navigate', '/radios')"
      >
        <span class="itunes-sidebar-label">{{ $t("radio") }}</span>
      </button>
      <button
        class="itunes-sidebar-row"
        type="button"
        @click="$emit('navigate', '/genres')"
      >
        <span class="itunes-sidebar-label">{{ $t("genres") }}</span>
      </button>

      <div class="itunes-sidebar-heading">{{ $t("playlists") }}</div>
      <button
        class="itunes-sidebar-row"
        :class="{ 'itunes-sidebar-row--active': sourceKind === 'favorites' }"
        type="button"
        @click="$emit('selectFavorites')"
      >
        <span class="itunes-sidebar-label">{{
          $t("itunes_favorited_tracks")
        }}</span>
      </button>
      <template v-for="row in rows" :key="row.key">
        <button
          v-if="row.kind === 'folder'"
          class="itunes-sidebar-row itunes-sidebar-row--folder"
          type="button"
          :style="{ paddingLeft: 14 + row.depth * 12 + 'px' }"
          :aria-expanded="expanded.has(row.folder_id ?? -1)"
          @click="$emit('toggleFolder', row.folder_id ?? -1)"
        >
          <span class="itunes-sidebar-caret">
            {{ expanded.has(row.folder_id ?? -1) ? "▾" : "▸" }}
          </span>
          <span class="itunes-sidebar-label">{{ row.name }}</span>
        </button>
        <button
          v-else
          class="itunes-sidebar-row itunes-sidebar-row--playlist"
          :class="{ 'itunes-sidebar-row--active': activeKey === row.key }"
          type="button"
          :title="row.name"
          :style="{ paddingLeft: 14 + row.depth * 12 + 'px' }"
          @click="pickPlaylist(row)"
        >
          <span class="itunes-sidebar-label">{{ row.name }}</span>
        </button>
      </template>
      <div v-if="rows.length === 0 && loaded" class="itunes-upnext-empty">
        {{ $t("itunes_no_playlists") }}
      </div>
    </div>
    <div class="itunes-sidebar-footer">
      <button
        type="button"
        :disabled="getInfoDisabled"
        @click="$emit('openGetInfo')"
      >
        <span aria-hidden="true">ⓘ</span>
        <span>{{ $t("itunes_get_info") }}</span>
      </button>
    </div>
  </aside>
</template>

<script lang="ts" setup>
import type { SidebarRow } from "@/helpers/itunes";
import type { Playlist } from "@/plugins/api/interfaces";

defineProps<{
  rows: SidebarRow[];
  expanded: ReadonlySet<number>;
  sourceKind: "library" | "favorites" | "playlist";
  activeKey: string | null;
  loaded: boolean;
  getInfoDisabled: boolean;
}>();

const emit = defineEmits<{
  selectLibrary: [];
  selectFavorites: [];
  toggleFolder: [folderId: number];
  selectPlaylist: [playlist: Playlist];
  navigate: [path: string];
  openGetInfo: [];
}>();

const pickPlaylist = (row: SidebarRow) => {
  if (row.playlist) emit("selectPlaylist", row.playlist);
};
</script>
