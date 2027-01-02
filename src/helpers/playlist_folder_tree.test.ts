import { describe, expect, it } from "vitest";
import type { Playlist, PlaylistFolder } from "@/plugins/api/interfaces";
import {
  buildPlaylistTreeRows,
  canMoveFolder,
  dropFolderForRow,
  folderPaths,
  folderSubtree,
} from "./playlist_folder_tree";

const folder = (
  item_id: number,
  name: string,
  parent_id: number | null = null,
  playlist_count = 0,
): PlaylistFolder => ({ item_id, name, parent_id, playlist_count });

const playlist = (name: string, folder_id: number | null = null): Playlist =>
  ({
    item_id: name,
    provider: "library",
    name,
    sort_name: name,
    uri: `library://playlist/${name}`,
    folder_id,
  }) as unknown as Playlist;

describe("buildPlaylistTreeRows", () => {
  it("lists folders by name, then the unfiled playlists by name", () => {
    const rows = buildPlaylistTreeRows(
      [playlist("Zebra"), playlist("Apple")],
      [folder(2, "Zed"), folder(1, "Alpha")],
      new Set(),
    );
    expect(rows.map((row) => row.key)).toEqual([
      "folder-1",
      "folder-2",
      "playlist-library://playlist/Apple",
      "playlist-library://playlist/Zebra",
    ]);
    expect(rows.every((row) => row.depth === 0)).toBe(true);
  });

  it("opens a folder to its subfolders and playlists, one level deeper", () => {
    const rows = buildPlaylistTreeRows(
      [playlist("Draft Mix", 2)],
      [folder(1, "Nuggets"), folder(2, "Draft", 1)],
      new Set([1]),
    );
    expect(rows.map((row) => row.key)).toEqual(["folder-1", "folder-2"]);
    expect(rows[1].depth).toBe(1);
  });

  it("hides everything inside a closed folder", () => {
    const rows = buildPlaylistTreeRows(
      [playlist("Draft Mix", 2)],
      [folder(1, "Nuggets"), folder(2, "Draft", 1)],
      new Set(),
    );
    expect(rows.map((row) => row.key)).toEqual(["folder-1"]);
    expect(rows[0].expanded).toBe(false);
  });

  it("shows a playlist whose folder is gone as unfiled, and an orphan folder at the root", () => {
    const rows = buildPlaylistTreeRows(
      [playlist("Lost Mix", 99)],
      [folder(1, "Nuggets"), folder(5, "Orphan", 42)],
      new Set(),
    );
    expect(rows.map((row) => row.key)).toEqual([
      "folder-1",
      "folder-5",
      "playlist-library://playlist/Lost Mix",
    ]);
    expect(rows[1].depth).toBe(0);
    expect(rows[2].parentId).toBeNull();
  });
});

describe("folderPaths and folderSubtree", () => {
  const folders = [
    folder(1, "Nuggets"),
    folder(2, "Draft", 1),
    folder(3, "Deep", 2),
    folder(4, "Other"),
  ];

  it("joins the folder names on the way to the root", () => {
    expect(folderPaths(folders).get(3)).toBe("Nuggets / Draft / Deep");
    expect(folderPaths(folders).get(4)).toBe("Other");
  });

  it("lists the subtree of a folder, the folder included", () => {
    expect([...folderSubtree(1, folders)].sort()).toEqual([1, 2, 3]);
    expect([...folderSubtree(4, folders)]).toEqual([4]);
  });

  it("refuses moving a folder into itself or one of its descendants", () => {
    expect(canMoveFolder(1, null, folders)).toBe(true);
    expect(canMoveFolder(1, 4, folders)).toBe(true);
    expect(canMoveFolder(1, 1, folders)).toBe(false);
    expect(canMoveFolder(1, 3, folders)).toBe(false);
    expect(canMoveFolder(4, 3, folders)).toBe(true);
  });
});

describe("dropFolderForRow", () => {
  it("receives a folder row into that folder and a playlist row into its own folder", () => {
    const rows = buildPlaylistTreeRows(
      [playlist("Top"), playlist("Nested", 1)],
      [folder(1, "Nuggets")],
      new Set([1]),
    );
    const folderRow = rows.find((row) => row.kind === "folder");
    const nestedRow = rows.find((row) => row.playlist?.name === "Nested");
    const topRow = rows.find((row) => row.playlist?.name === "Top");
    expect(dropFolderForRow(folderRow!)).toBe(1);
    expect(dropFolderForRow(nestedRow!)).toBe(1);
    expect(dropFolderForRow(topRow!)).toBeNull();
  });
});
