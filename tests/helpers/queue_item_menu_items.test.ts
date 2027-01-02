import MenuItemIcon from "@/components/MenuItemIcon.vue";
import { getFavoriteMenuItems } from "@/helpers/favorites";
import { getQueueItemMenuItems } from "@/helpers/queue_item_menu_items";
import type { PlayerQueue } from "@/plugins/api/interfaces";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { playerQueue } from "../fixtures/playerQueue";
import { providerMapping } from "../fixtures/providerMapping";
import { queueItem } from "../fixtures/queueItem";
import { track } from "../fixtures/track";

const { storeMock } = vi.hoisted(() => ({
  storeMock: {
    activePlayerQueue: undefined as PlayerQueue | undefined,
    showFullscreenPlayer: true,
    enabledPlugins: new Set<string>(),
  },
}));

vi.mock("@/plugins/auth", () => ({
  authManager: { hasScope: () => true },
}));

const { apiMock } = vi.hoisted(() => ({
  apiMock: {
    providers: {
      "test_provider--1": { available: true, supported_features: [] },
    },
    queueCommandPlayIndex: vi.fn(),
    queueCommandMoveNext: vi.fn(),
    queueCommandMoveItemEnd: vi.fn(),
    queueCommandDelete: vi.fn(),
    setFavorite: vi.fn(() => Promise.resolve()),
    setItemRating: vi.fn(() => Promise.resolve()),
  },
}));

vi.mock("@/plugins/api", () => ({ default: apiMock, api: apiMock }));

vi.mock("@/plugins/router", () => ({
  default: { push: vi.fn() },
}));

vi.mock("@/plugins/store", () => ({
  store: storeMock,
}));

const labels = (items: { label: string }[]) => items.map((i) => i.label);

describe("getQueueItemMenuItems", () => {
  beforeEach(() => {
    storeMock.activePlayerQueue = playerQueue({
      items: 5,
      current_index: 0,
      index_in_buffer: 1,
    });
  });

  it("offers the full action set on an up-next item", () => {
    const items = getQueueItemMenuItems(queueItem(), 3);
    expect(labels(items)).toEqual([
      "play_now",
      "play_next",
      "queue_move_end",
      "queue_delete",
    ]);
  });

  it("adds the item's like, rating and show info for track items", () => {
    const items = getQueueItemMenuItems(queueItem({ media_item: track() }), 3);
    expect(labels(items)).toEqual([
      "play_now",
      "play_next",
      "favorites_add",
      "rating",
      "queue_move_end",
      "queue_delete",
      "show_info",
    ]);
  });

  it("offers removing the like of a track the user already likes", () => {
    const items = getQueueItemMenuItems(
      queueItem({ media_item: track({ favorite: true }) }),
      3,
    );
    expect(labels(items)).toContain("favorites_remove");
    expect(labels(items)).not.toContain("favorites_add");
  });

  it("likes a track from the queue menu, optimistically", async () => {
    const mediaItem = track();
    const items = getQueueItemMenuItems(
      queueItem({ media_item: mediaItem }),
      3,
    );
    items.find((i) => i.label === "favorites_add")?.action?.();
    expect(apiMock.setFavorite).toHaveBeenCalledWith(mediaItem, true);
    expect(mediaItem.favorite).toBe(true);
  });

  it("ticks the current rating in the rating submenu", () => {
    const items = getQueueItemMenuItems(
      queueItem({ media_item: track({ user_rating: 4 }) }),
      3,
    );
    const rating = items.find((i) => i.label === "rating");
    expect(rating?.subItems?.map((s) => s.label)).toEqual([
      "rating_stars_5",
      "rating_stars_4",
      "rating_stars_3",
      "rating_stars_2",
      "rating_stars_1",
      "rating_clear",
    ]);
    expect(
      rating?.subItems?.find((s) => s.label === "rating_stars_4")?.selected,
    ).toBe(true);
    expect(
      rating?.subItems?.find((s) => s.label === "rating_stars_5")?.selected,
    ).toBe(false);
  });

  it("sets a rating from the submenu", () => {
    const mediaItem = track();
    const items = getQueueItemMenuItems(
      queueItem({ media_item: mediaItem }),
      3,
    );
    const rating = items.find((i) => i.label === "rating");
    rating?.subItems?.find((s) => s.label === "rating_stars_5")?.action?.();
    expect(apiMock.setItemRating).toHaveBeenCalledWith(mediaItem, 5);
    expect(mediaItem.user_rating).toBe(5);
  });

  it("renders queue actions as SVG icons", () => {
    const items = getQueueItemMenuItems(queueItem({ media_item: track() }), 3);
    const wrapper = mount({
      render: () =>
        h(
          "div",
          items.map((item) => h(MenuItemIcon, { icon: item.icon })),
        ),
    });

    expect(wrapper.findAll("svg")).toHaveLength(items.length);
    expect(wrapper.find(".mdi").exists()).toBe(false);
    wrapper.unmount();
  });

  it("adds the existing share preview action for a supported queue track", () => {
    storeMock.enabledPlugins.add("share_provider");
    const mediaItem = track({ provider_mappings: [providerMapping()] });

    const items = getQueueItemMenuItems(
      queueItem({ media_item: mediaItem }),
      3,
    );

    expect(labels(items)).toContain("share.open_preview");
  });

  it("locks the buffered item while the server locks it", () => {
    storeMock.activePlayerQueue = playerQueue({
      items: 5,
      current_index: 0,
      index_in_buffer: 1,
      last_locked_index: 1,
    });
    const items = getQueueItemMenuItems(queueItem(), 1);
    expect(items.find((i) => i.label === "queue_delete")?.disabled).toBe(true);
  });

  it("frees the buffered item when the server only locks the playing one", () => {
    storeMock.activePlayerQueue = playerQueue({
      items: 5,
      current_index: 0,
      index_in_buffer: 1,
      last_locked_index: 0,
    });
    const items = getQueueItemMenuItems(queueItem(), 1);
    expect(items.find((i) => i.label === "queue_delete")?.disabled).toBe(false);
  });
});

describe("getFavoriteMenuItems with the caller's own state", () => {
  it("shows the state the caller holds and hands the change back", () => {
    const mediaItem = track();
    let state: boolean | null = true;
    const items = getFavoriteMenuItems(mediaItem, {
      state,
      onStateChange: (value) => {
        state = value;
      },
    });

    expect(items.map((item) => item.label)).toEqual(["favorites_remove"]);
    items[0].action?.();
    expect(state).toBeNull();
    expect(mediaItem.favorite).toBeNull();
  });
});
