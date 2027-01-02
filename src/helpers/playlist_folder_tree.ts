// The library playlists can be shown as a folder tree: folders nest through
// parent_id and a playlist is filed in at most one folder (folder_id). These
// helpers turn the flat folder list and playlists into the visible rows and
// decide whether a drag-and-drop move is allowed.
import type { Playlist, PlaylistFolder } from "@/plugins/api/interfaces";

export interface PlaylistTreeRow {
  // folder and playlist rows alternate at every depth
  kind: "folder" | "playlist";
  // 0 for a row at the root of the listing
  depth: number;
  // stable key for the row (used as the v-for key)
  key: string;
  folder?: PlaylistFolder;
  playlist?: Playlist;
  // folder rows only: open or closed
  expanded?: boolean;
  // playlist rows only: the folder it is filed in (null for unfiled)
  parentId?: number | null;
}

// names sort like a person reads them: case-insensitive, numbers in order
function compareNames(a: string | undefined, b: string | undefined): number {
  return (a ?? "").localeCompare(b ?? "", undefined, {
    sensitivity: "base",
    numeric: true,
  });
}

/** All folders with their full path, e.g. 7 -> "Nuggets / Draft". */
export function folderPaths(folders: PlaylistFolder[]): Map<number, string> {
  const byId = new Map(folders.map((folder) => [folder.item_id, folder]));
  const paths = new Map<number, string>();
  for (const folder of folders) {
    const parts: string[] = [];
    const seen = new Set<number>();
    let current: PlaylistFolder | undefined = folder;
    while (current && !seen.has(current.item_id)) {
      seen.add(current.item_id);
      parts.unshift(current.name);
      current =
        current.parent_id === null ? undefined : byId.get(current.parent_id);
    }
    paths.set(folder.item_id, parts.join(" / "));
  }
  return paths;
}

/** The folders below the given one, the folder itself included. */
export function folderSubtree(
  folderId: number,
  folders: PlaylistFolder[],
): Set<number> {
  const subtree = new Set<number>([folderId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const folder of folders) {
      if (
        folder.parent_id !== null &&
        subtree.has(folder.parent_id) &&
        !subtree.has(folder.item_id)
      ) {
        subtree.add(folder.item_id);
        grew = true;
      }
    }
  }
  return subtree;
}

/** Whether a folder may be dropped into the given folder (null is the root). */
export function canMoveFolder(
  folderId: number,
  targetFolderId: number | null,
  folders: PlaylistFolder[],
): boolean {
  if (targetFolderId === null) return true;
  if (targetFolderId === folderId) return false;
  return !folderSubtree(folderId, folders).has(targetFolderId);
}

/**
 * The visible rows of the tree: a folder's subfolders (when the folder is
 * open), then the playlists filed in it, both sorted by name.
 */
export function buildPlaylistTreeRows(
  playlists: Playlist[],
  folders: PlaylistFolder[],
  expanded: ReadonlySet<number>,
): PlaylistTreeRow[] {
  const knownFolders = new Set(folders.map((folder) => folder.item_id));
  const folderChildren = new Map<number | null, PlaylistFolder[]>();
  for (const folder of folders) {
    // a folder whose parent is missing is shown at the root rather than lost
    const parent =
      folder.parent_id !== null && knownFolders.has(folder.parent_id)
        ? folder.parent_id
        : null;
    const bucket = folderChildren.get(parent) ?? [];
    bucket.push(folder);
    folderChildren.set(parent, bucket);
  }
  for (const bucket of folderChildren.values())
    bucket.sort((a, b) => compareNames(a.name, b.name));

  const playlistChildren = new Map<number | null, Playlist[]>();
  for (const playlist of playlists) {
    const folderId = playlist.folder_id ?? null;
    // a playlist whose folder is gone is shown as unfiled rather than lost
    const parent =
      folderId !== null && knownFolders.has(folderId) ? folderId : null;
    const bucket = playlistChildren.get(parent) ?? [];
    bucket.push(playlist);
    playlistChildren.set(parent, bucket);
  }
  for (const bucket of playlistChildren.values())
    bucket.sort((a, b) =>
      compareNames(a.sort_name ?? a.name, b.sort_name ?? b.name),
    );

  const rows: PlaylistTreeRow[] = [];
  const addRows = function (parent: number | null, depth: number): void {
    for (const folder of folderChildren.get(parent) ?? []) {
      const open = expanded.has(folder.item_id);
      const hasChildren =
        (folderChildren.get(folder.item_id)?.length ?? 0) > 0 ||
        (playlistChildren.get(folder.item_id)?.length ?? 0) > 0;
      rows.push({
        kind: "folder",
        depth,
        key: `folder-${folder.item_id}`,
        folder,
        expanded: open && hasChildren,
      });
      if (open) addRows(folder.item_id, depth + 1);
    }
    for (const playlist of playlistChildren.get(parent) ?? []) {
      rows.push({
        kind: "playlist",
        depth,
        key: `playlist-${playlist.uri}`,
        playlist,
        parentId: parent,
      });
    }
  };
  addRows(null, 0);
  return rows;
}

/**
 * The folder a row stands for as a drop target: a folder row receives into
 * that folder, a playlist row receives into the folder of that playlist.
 */
export function dropFolderForRow(row: PlaylistTreeRow): number | null {
  if (row.kind === "folder" && row.folder) return row.folder.item_id;
  return row.parentId ?? null;
}
