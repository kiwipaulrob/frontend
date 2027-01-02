/**
 * Pure helpers for the iTunes-style library window.
 *
 * Everything here is presentation logic: formatting track metadata the way an
 * iTunes song list shows it, and turning the flat playlist/folder listings
 * from the server into the nested sidebar tree.
 */
import type {
  Playlist,
  PlaylistFolder,
  QueueItem,
  Track,
} from "@/plugins/api/interfaces";

/** mm:ss, or h:mm:ss for long items; "--:--" when the length is unknown. */
export function formatTime(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return "--:--";
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

/** "Artist 1, Artist 2" from a track's artist mappings. */
export function trackArtists(track: Track): string {
  const artists = Array.isArray(track.artists) ? track.artists : [];
  return artists
    .map((artist) => artist?.name ?? "")
    .filter(Boolean)
    .join(", ");
}

/** The album name of a track, if it has one. */
export function trackAlbum(track: Track): string {
  return track.album?.name ?? "";
}

/** Genres joined for the genre cell. */
export function trackGenre(track: Track): string {
  const genres = track.metadata?.genres;
  if (!Array.isArray(genres)) return "";
  return genres.filter(Boolean).join(", ");
}

/** The composer, shown as the optional Composer column. */
export function trackComposer(track: Track): string {
  const performers = track.metadata?.performers;
  if (!Array.isArray(performers)) return "";
  return performers.find((performer) => !!performer) ?? "";
}

/** Release year, or an empty string when the provider did not give a date. */
export function trackYear(track: Track): string {
  const date = track.metadata?.release_date;
  if (!date) return "";
  return String(date).slice(0, 4);
}

/** "Artist — Album" under the LCD track title. */
export function queueItemSubtitle(item: QueueItem | null): string {
  if (!item) return "";
  const media = item.media_item as Track | null | undefined;
  if (!media) return "";
  const artists = trackArtists(media);
  const album = trackAlbum(media);
  if (artists && album) return `${artists} — ${album}`;
  return artists || album || "";
}

/** A folder in the sidebar tree with its children and own playlists. */
export interface SidebarFolder {
  folder_id: number;
  name: string;
  children: SidebarFolder[];
  playlists: Playlist[];
}

/** Playlists (and folders) that are not filed in any folder. */
export interface PlaylistSidebar {
  folders: SidebarFolder[];
  unfiled: Playlist[];
}

function byName(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}

/**
 * Build the nested playlist folder sidebar from the flat folder and playlist
 * listings. Folders appear before playlists at each level, each alphabetically;
 * a folder whose parent is missing (stale cache) is shown at the root instead
 * of disappearing.
 */
export function buildPlaylistSidebar(
  folders: PlaylistFolder[],
  playlists: Playlist[],
): PlaylistSidebar {
  const nodes = new Map<number, SidebarFolder>();
  for (const folder of folders) {
    nodes.set(folder.item_id, {
      folder_id: folder.item_id,
      name: folder.name,
      children: [],
      playlists: [],
    });
  }
  const roots: SidebarFolder[] = [];
  for (const folder of folders) {
    const node = nodes.get(folder.item_id);
    if (!node) continue;
    const parent =
      folder.parent_id === null || folder.parent_id === undefined
        ? undefined
        : nodes.get(folder.parent_id);
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  }
  const unfiled: Playlist[] = [];
  for (const playlist of playlists) {
    const folderId = playlist.folder_id;
    const parent =
      folderId === null || folderId === undefined
        ? undefined
        : nodes.get(folderId);
    if (parent) parent.playlists.push(playlist);
    else unfiled.push(playlist);
  }
  const sortNode = (node: SidebarFolder): void => {
    node.children.sort((a, b) => byName(a.name, b.name));
    node.playlists.sort((a, b) => byName(a.name, b.name));
    node.children.forEach(sortNode);
  };
  roots.sort((a, b) => byName(a.name, b.name));
  roots.forEach(sortNode);
  unfiled.sort((a, b) => byName(a.name, b.name));
  return { folders: roots, unfiled };
}

/** One visible line in the sidebar after folding out closed folders. */
export interface SidebarRow {
  kind: "folder" | "playlist";
  key: string;
  name: string;
  depth: number;
  has_children: boolean;
  folder_id?: number;
  playlist?: Playlist;
}

/** Flatten the tree to the visible rows for the given open folder ids. */
export function flattenPlaylistSidebar(
  sidebar: PlaylistSidebar,
  expanded: ReadonlySet<number>,
): SidebarRow[] {
  const rows: SidebarRow[] = [];
  const walk = (node: SidebarFolder, depth: number): void => {
    const open = expanded.has(node.folder_id);
    rows.push({
      kind: "folder",
      key: `folder-${node.folder_id}`,
      name: node.name,
      depth,
      has_children: node.children.length > 0 || node.playlists.length > 0,
      folder_id: node.folder_id,
    });
    if (!open) return;
    for (const child of node.children) walk(child, depth + 1);
    for (const playlist of node.playlists) {
      rows.push({
        kind: "playlist",
        key: `playlist-${playlist.provider}-${playlist.item_id}`,
        name: playlist.name,
        depth: depth + 1,
        has_children: false,
        playlist,
      });
    }
  };
  for (const root of sidebar.folders) walk(root, 0);
  for (const playlist of sidebar.unfiled) {
    rows.push({
      kind: "playlist",
      key: `playlist-${playlist.provider}-${playlist.item_id}`,
      name: playlist.name,
      depth: 0,
      has_children: false,
      playlist,
    });
  }
  return rows;
}
