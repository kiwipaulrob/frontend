<template>
  <div class="itunes-modal-backdrop" @click.self="$emit('close')">
    <div
      class="itunes-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="$t('itunes_get_info')"
    >
      <div class="itunes-modal-head">
        <span class="itunes-getinfo-art">
          <img v-if="artUrl" :src="artUrl" alt="" />
          <template v-else>{{ initials }}</template>
        </span>
        <span>{{ $t("itunes_get_info") }}</span>
      </div>
      <div v-if="track" class="itunes-modal-body">
        <div class="itunes-getinfo-grid">
          <span class="itunes-getinfo-key">{{ $t("itunes_name") }}</span>
          <span class="itunes-getinfo-value">{{ track.name }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_artist") }}</span>
          <span class="itunes-getinfo-value">{{
            trackArtists(track) || "—"
          }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_album") }}</span>
          <span class="itunes-getinfo-value">{{
            trackAlbum(track) || "—"
          }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_composer") }}</span>
          <span class="itunes-getinfo-value">{{
            trackComposer(track) || "—"
          }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_genre") }}</span>
          <span class="itunes-getinfo-value">{{
            trackGenre(track) || "—"
          }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_year") }}</span>
          <span class="itunes-getinfo-value">{{
            trackYear(track) || "—"
          }}</span>
          <span class="itunes-getinfo-key">{{
            $t("itunes_track_number")
          }}</span>
          <span class="itunes-getinfo-value">{{ trackPosition(track) }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_time") }}</span>
          <span class="itunes-getinfo-value">{{
            formatTime(track.duration)
          }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_kind") }}</span>
          <span class="itunes-getinfo-value">{{ track.media_type }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_favorite") }}</span>
          <span class="itunes-getinfo-value">{{ favoriteText(track) }}</span>
          <span class="itunes-getinfo-key">{{ $t("itunes_provider") }}</span>
          <span class="itunes-getinfo-value">{{ track.provider }}</span>
        </div>
        <p class="itunes-getinfo-note">{{ $t("itunes_get_info_read_only") }}</p>
      </div>
      <div v-else class="itunes-modal-body">
        <p class="itunes-upnext-empty">{{ $t("itunes_no_selection") }}</p>
      </div>
      <div class="itunes-modal-foot">
        <button type="button" autofocus @click="$emit('close')">
          {{ $t("itunes_close") }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  formatTime,
  trackAlbum,
  trackArtists,
  trackComposer,
  trackGenre,
  trackYear,
} from "@/helpers/itunes";
import { getMediaItemImageUrl } from "@/helpers/utils";
import type { Track } from "@/plugins/api/interfaces";
import { computed } from "vue";

const props = defineProps<{
  track: Track | null;
}>();

defineEmits<{
  close: [];
}>();

const artUrl = computed(() => {
  const image = props.track?.metadata?.images?.[0];
  if (!image) return "";
  return getMediaItemImageUrl(image, 144);
});

const initials = computed(() => {
  const name = props.track?.name ?? "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
});

const trackPosition = (track: Track): string => {
  const number = track.track_number;
  if (!number) return "—";
  const disc = track.disc_number;
  return disc && disc > 1 ? `${disc}-${number}` : String(number);
};

const favoriteText = (track: Track): string => {
  if (track.favorite === true) return "♥";
  if (track.favorite === false) return "✕";
  return "—";
};
</script>
