import type {
  Playlist,
  PlaylistFolder,
  QueueItem,
  Track,
} from "@/plugins/api/interfaces";
import { describe, expect, it } from "vitest";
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
} from "./itunes";

function track(overrides: Partial<Track> = {}): Track {
  return {
    name: "A song",
    duration: 167,
    artists: [{ name: "Zoh Amba" }],
    album: { name: "Eyes Full" },
    metadata: {
      genres: ["jazz", "free jazz"],
      performers: ["Zoh Amba"],
      release_date: "2026-07-01",
    },
    ...overrides,
  } as unknown as Track;
}

describe("formatTime", () => {
  it("formats minutes and seconds", () => {
    expect(formatTime(167)).toBe("2:47");
    expect(formatTime(5)).toBe("0:05");
  });

  it("formats hours for long items", () => {
    expect(formatTime(3725)).toBe("1:02:05");
  });

  it("shows a placeholder when the length is unknown", () => {
    expect(formatTime(null)).toBe("--:--");
    expect(formatTime(Number.NaN)).toBe("--:--");
  });
});

describe("track field helpers", () => {
  it("joins artist mappings", () => {
    expect(
      trackArtists(
        track({
          artists: [
            { name: "Kim Deal" },
            { name: "Bonobo" },
          ] as unknown as Track["artists"],
        }),
      ),
    ).toBe("Kim Deal, Bonobo");
    expect(trackArtists(track({ artists: [] }))).toBe("");
  });

  it("reads album, genre, composer and year", () => {
    const t = track();
    expect(trackAlbum(t)).toBe("Eyes Full");
    expect(trackGenre(t)).toBe("jazz, free jazz");
    expect(trackComposer(t)).toBe("Zoh Amba");
    expect(trackYear(t)).toBe("2026");
    expect(trackAlbum(track({ album: null }))).toBe("");
    expect(trackYear(track({ metadata: {} as Track["metadata"] }))).toBe("");
  });
});

describe("queueItemSubtitle", () => {
  it("combines artist and album", () => {
    const item = { media_item: track() } as unknown as QueueItem;
    expect(queueItemSubtitle(item)).toBe("Zoh Amba — Eyes Full");
  });

  it("returns nothing without a media item", () => {
    expect(queueItemSubtitle(null)).toBe("");
    expect(
      queueItemSubtitle({ media_item: null } as unknown as QueueItem),
    ).toBe("");
  });
});

function folder(
  item_id: number,
  name: string,
  parent_id: number | null,
): PlaylistFolder {
  return { item_id, name, parent_id, playlist_count: 0 };
}

function playlist(
  item_id: string,
  name: string,
  folder_id: number | null,
): Playlist {
  return {
    item_id,
    provider: "library",
    name,
    folder_id,
  } as unknown as Playlist;
}

describe("buildPlaylistSidebar", () => {
  it("nests folders and files playlists alphabetically", () => {
    const folders = [
      folder(1, "Dandelion", null),
      folder(2, "Archive", 1),
      folder(3, "Singles", null),
    ];
    const playlists = [
      playlist("c", "Zed mix", 1),
      playlist("a", "Alpha mix", 1),
      playlist("b", "Unfiled mix", null),
      playlist("d", "Deep mix", 2),
    ];
    const sidebar = buildPlaylistSidebar(folders, playlists);
    expect(sidebar.folders.map((f) => f.name)).toEqual([
      "Dandelion",
      "Singles",
    ]);
    expect(sidebar.folders[0].children.map((f) => f.name)).toEqual(["Archive"]);
    expect(sidebar.folders[0].playlists.map((p) => p.name)).toEqual([
      "Alpha mix",
      "Zed mix",
    ]);
    expect(sidebar.folders[0].children[0].playlists.map((p) => p.name)).toEqual(
      ["Deep mix"],
    );
    expect(sidebar.folders[1].playlists).toEqual([]);
    expect(sidebar.unfiled.map((p) => p.name)).toEqual(["Unfiled mix"]);
  });

  it("shows an orphaned folder at the root instead of dropping it", () => {
    const sidebar = buildPlaylistSidebar([folder(5, "Orphan", 99)], []);
    expect(sidebar.folders.map((f) => f.name)).toEqual(["Orphan"]);
  });
});

describe("flattenPlaylistSidebar", () => {
  const folders = [folder(1, "Dandelion", null), folder(2, "Archive", 1)];
  const playlists = [
    playlist("a", "Alpha", 1),
    playlist("b", "Deep", 2),
    playlist("c", "Unfiled", null),
  ];

  it("hides children of a closed folder", () => {
    const rows = flattenPlaylistSidebar(
      buildPlaylistSidebar(folders, playlists),
      new Set(),
    );
    expect(rows.map((r) => r.name)).toEqual(["Dandelion", "Unfiled"]);
    expect(rows[0].has_children).toBe(true);
  });

  it("lists children at the next depth once opened", () => {
    const rows = flattenPlaylistSidebar(
      buildPlaylistSidebar(folders, playlists),
      new Set([1, 2]),
    );
    expect(rows.map((r) => `${r.kind}:${r.name}:${r.depth}`)).toEqual([
      "folder:Dandelion:0",
      "folder:Archive:1",
      "playlist:Deep:2",
      "playlist:Alpha:1",
      "playlist:Unfiled:0",
    ]);
  });
});
