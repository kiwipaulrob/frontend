<template>
  <aside class="itunes-upnext">
    <div class="itunes-panel-title">{{ $t("itunes_up_next") }}</div>
    <div class="itunes-upnext-list">
      <div v-if="loading" class="itunes-upnext-empty">
        {{ $t("itunes_loading") }}
      </div>
      <div v-else-if="items.length === 0" class="itunes-upnext-empty">
        {{ $t("itunes_queue_empty") }}
      </div>
      <template v-else>
        <button
          v-for="item in items"
          :key="item.queue_item_id"
          class="itunes-upnext-item"
          type="button"
          :title="item.name"
          @click="$emit('play', item.sort_index)"
        >
          <span class="itunes-upnext-art">
            <img v-if="artUrl(item)" :src="artUrl(item)" alt="" />
            <template v-else>{{ initials(item.name) }}</template>
          </span>
          <span class="itunes-upnext-text">
            <span class="itunes-upnext-name">{{ item.name }}</span>
            <span class="itunes-upnext-sub">{{ queueItemSubtitle(item) }}</span>
          </span>
        </button>
      </template>
    </div>
  </aside>
</template>

<script lang="ts" setup>
import { queueItemSubtitle } from "@/helpers/itunes";
import { getMediaItemImageUrl } from "@/helpers/utils";
import type { QueueItem } from "@/plugins/api/interfaces";

defineProps<{
  items: QueueItem[];
  loading: boolean;
}>();

defineEmits<{
  play: [index: number];
}>();

const artUrl = (item: QueueItem): string => {
  if (!item.image) return "";
  return getMediaItemImageUrl(item.image, 64);
};

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
</script>
