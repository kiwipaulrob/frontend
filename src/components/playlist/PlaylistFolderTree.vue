<!--
  The library playlists as a folder tree: folders open and close in place,
  playlists are filed under a folder, and rows are dragged onto a folder (or
  between siblings) to move them. Folders stay sorted by name.
-->
<template>
  <div
    class="flex h-full flex-col overflow-y-auto p-2"
    data-testid="playlist-folder-tree"
  >
    <div
      v-if="dragging"
      class="mb-2 rounded-md border border-dashed p-2 text-center text-xs text-muted-foreground"
      :class="{ 'ring-1 ring-primary': rootDropActive }"
      data-testid="playlist-folder-tree-drop-root"
      @dragover.prevent="onRootDragOver"
      @dragleave="rootDropActive = false"
      @drop.prevent="onRootDrop"
    >
      {{ $t("playlist_folder_tree.drop_root") }}
    </div>
    <div v-if="loading" class="p-3 text-sm text-muted-foreground">
      {{ $t("playlist_folder_tree.loading") }}
    </div>
    <div v-else-if="!rows.length" class="p-3 text-sm text-muted-foreground">
      {{ $t("playlist_folder_tree.empty") }}
    </div>
    <div
      v-for="row in rows"
      :key="row.key"
      class="flex items-center gap-1.5 rounded-md py-1.5 pe-2 hover:bg-accent"
      :class="{ 'bg-accent/60 ring-1 ring-primary': dragOverKey === row.key }"
      :style="{ paddingInlineStart: `${row.depth * 18 + 8}px` }"
      :data-testid="row.key"
      draggable="true"
      @dragstart="onDragStart(row, $event)"
      @dragend="onDragEnd"
      @dragover.prevent="onDragOver(row)"
      @dragleave="onDragLeave(row)"
      @drop.prevent="onDrop(row)"
    >
      <template v-if="row.kind === 'folder' && row.folder">
        <button
          type="button"
          class="flex size-5 shrink-0 items-center justify-center rounded hover:bg-background"
          :aria-label="
            row.expanded
              ? $t('playlist_folder_tree.collapse')
              : $t('playlist_folder_tree.expand')
          "
          :aria-expanded="row.expanded ? 'true' : 'false'"
          @click.stop="toggleFolder(row.folder.item_id)"
        >
          <ChevronDown v-if="row.expanded" class="size-4" />
          <ChevronRight v-else class="size-4" />
        </button>
        <Folder class="size-4 shrink-0" />
        <span class="truncate">{{ row.folder.name }}</span>
        <span class="ms-auto text-xs text-muted-foreground">
          {{ row.folder.playlist_count }}
        </span>
      </template>
      <template v-else-if="row.playlist">
        <span class="size-5 shrink-0" aria-hidden="true"></span>
        <ListMusic class="size-4 shrink-0" />
        <button
          type="button"
          class="truncate text-start hover:underline"
          @click="openPlaylist(row.playlist)"
        >
          {{ row.playlist.name }}
        </button>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  buildPlaylistTreeRows,
  canMoveFolder,
  dropFolderForRow,
  type PlaylistTreeRow,
} from "@/helpers/playlist_folder_tree";
import api from "@/plugins/api";
import type { Playlist, PlaylistFolder } from "@/plugins/api/interfaces";
import { $t } from "@/plugins/i18n";
import router from "@/plugins/router";
import { ChevronDown, ChevronRight, Folder, ListMusic } from "@lucide/vue";
import { computed, onMounted, ref } from "vue";
import { toast } from "vue-sonner";

// the folders left open, kept in the browser so the tree opens the same way next time
const EXPANDED_KEY = "playlist_folder_tree.expanded";

type DragPayload =
  { kind: "folder"; folderId: number } | { kind: "playlist"; itemId: string };

function loadExpanded(): Set<number> {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(EXPANDED_KEY) ?? "[]",
    );
    return new Set(
      Array.isArray(stored)
        ? stored.filter((id): id is number => typeof id === "number")
        : [],
    );
  } catch {
    return new Set();
  }
}

const playlists = ref<Playlist[]>([]);
const folders = ref<PlaylistFolder[]>([]);
const loading = ref(true);
const expanded = ref<Set<number>>(loadExpanded());
const dragPayload = ref<DragPayload | null>(null);
const dragOverKey = ref<string | null>(null);
const rootDropActive = ref(false);

const dragging = computed(() => dragPayload.value !== null);
const rows = computed(() =>
  buildPlaylistTreeRows(playlists.value, folders.value, expanded.value),
);

// the tree needs every library playlist at once; the listing is paged, so walk the
// pages until a short one rather than asking for an arbitrary large limit
const PLAYLIST_PAGE_SIZE = 500;

async function loadAllLibraryPlaylists(): Promise<Playlist[]> {
  const all: Playlist[] = [];
  for (let offset = 0; ; offset += PLAYLIST_PAGE_SIZE) {
    const page = await api.getLibraryPlaylists(
      undefined,
      undefined,
      PLAYLIST_PAGE_SIZE,
      offset,
    );
    all.push(...page);
    if (page.length < PLAYLIST_PAGE_SIZE) return all;
  }
}

async function reload(): Promise<void> {
  try {
    const [folderList, playlistList] = await Promise.all([
      api.getPlaylistFolderTree(),
      loadAllLibraryPlaylists(),
    ]);
    folders.value = folderList;
    playlists.value = playlistList;
  } catch (err) {
    toast.error($t("playlist_folder_tree.load_failed"), {
      description: String(err),
    });
  } finally {
    loading.value = false;
  }
}

function toggleFolder(folderId: number): void {
  const next = new Set(expanded.value);
  if (next.has(folderId)) next.delete(folderId);
  else next.add(folderId);
  expanded.value = next;
  try {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]));
  } catch {
    // a browser without storage only loses the open state between visits
  }
}

function openPlaylist(playlist: Playlist): void {
  void router.push({
    name: "playlist",
    params: { provider: playlist.provider, itemId: playlist.item_id },
  });
}

function onDragStart(row: PlaylistTreeRow, event: Event): void {
  let payload: DragPayload | undefined;
  if (row.kind === "folder" && row.folder) {
    payload = { kind: "folder", folderId: row.folder.item_id };
  } else if (row.playlist) {
    payload = { kind: "playlist", itemId: row.playlist.item_id };
  }
  if (!payload) return;
  dragPayload.value = payload;
  const dragEvent = event as DragEvent;
  if (dragEvent.dataTransfer) {
    dragEvent.dataTransfer.effectAllowed = "move";
    dragEvent.dataTransfer.setData("text/plain", row.key);
  }
}

function onDragEnd(): void {
  dragPayload.value = null;
  dragOverKey.value = null;
  rootDropActive.value = false;
}

function acceptsDrop(row: PlaylistTreeRow): boolean {
  const payload = dragPayload.value;
  if (!payload) return false;
  if (payload.kind === "playlist") return true;
  return canMoveFolder(payload.folderId, dropFolderForRow(row), folders.value);
}

function onDragOver(row: PlaylistTreeRow): void {
  if (!acceptsDrop(row)) return;
  dragOverKey.value = row.key;
}

function onDragLeave(row: PlaylistTreeRow): void {
  if (dragOverKey.value === row.key) dragOverKey.value = null;
}

async function filePlaylist(
  itemId: string,
  folderId: number | null,
): Promise<void> {
  const playlist = playlists.value.find((item) => item.item_id === itemId);
  if (playlist && (playlist.folder_id ?? null) === folderId) return;
  try {
    await api.setPlaylistFolderId(itemId, folderId);
    await reload();
  } catch (err) {
    toast.error($t("playlist_folder_tree.move_failed"), {
      description: String(err),
    });
  }
}

async function moveFolder(
  folderId: number,
  parentId: number | null,
): Promise<void> {
  const folder = folders.value.find((item) => item.item_id === folderId);
  if (folder && folder.parent_id === parentId) return;
  try {
    await api.movePlaylistFolder(folderId, parentId);
    await reload();
  } catch (err) {
    toast.error($t("playlist_folder_tree.move_failed"), {
      description: String(err),
    });
  }
}

async function onDrop(row: PlaylistTreeRow): Promise<void> {
  const payload = dragPayload.value;
  onDragEnd();
  if (!payload) return;
  const targetFolder = dropFolderForRow(row);
  if (payload.kind === "folder") {
    if (!canMoveFolder(payload.folderId, targetFolder, folders.value)) return;
    await moveFolder(payload.folderId, targetFolder);
    return;
  }
  await filePlaylist(payload.itemId, targetFolder);
}

function onRootDragOver(): void {
  if (dragPayload.value) rootDropActive.value = true;
}

async function onRootDrop(): Promise<void> {
  const payload = dragPayload.value;
  onDragEnd();
  if (!payload) return;
  if (payload.kind === "folder") await moveFolder(payload.folderId, null);
  else await filePlaylist(payload.itemId, null);
}

onMounted(() => {
  void reload();
});
</script>
