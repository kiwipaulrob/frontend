<template>
  <!-- the playing item's own rating, editable in place; live updates from
       another tab arrive as FAVORITE_UPDATED (the rating rides along) -->
  <StarRating v-if="item" :item="item" />
</template>

<script setup lang="ts">
import StarRating from "@/components/StarRating.vue";
import { setRatingState, subscribeOwnFavorites } from "@/helpers/favorites";
import { canRateItem, type RatableItem } from "@/helpers/rating";
import { store } from "@/plugins/store";
import { computed, onMounted, onUnmounted } from "vue";

// nothing to show for an item the signed-in user may not rate (a live source,
// a podcast episode, a read-only user)
const item = computed<RatableItem | undefined>(() => {
  const mediaItem = store.curQueueItem?.media_item;
  return mediaItem && canRateItem(mediaItem) ? mediaItem : undefined;
});

let unsubscribeFavorites: (() => void) | undefined;
onMounted(() => {
  unsubscribeFavorites = subscribeOwnFavorites((update) => {
    if (item.value?.uri === update.uri && "rating" in update) {
      setRatingState(item.value, update.rating ?? null);
    }
  });
});
onUnmounted(() => unsubscribeFavorites?.());
</script>
