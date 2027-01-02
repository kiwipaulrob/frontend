<template>
  <div class="itunes-lcd" :class="{ 'itunes-lcd--empty': !title }">
    <div class="itunes-lcd-controls">
      <button
        class="itunes-lcd-button"
        type="button"
        :disabled="disabled"
        :title="$t('itunes_previous')"
        @click="$emit('previous')"
      >
        <SkipBack :size="14" :stroke-width="2" />
      </button>
      <button
        class="itunes-lcd-button itunes-lcd-button--play"
        type="button"
        :disabled="disabled"
        :title="playing ? $t('itunes_pause') : $t('itunes_play')"
        @click="$emit('playPause')"
      >
        <Pause v-if="playing" :size="13" :stroke-width="2" />
        <Play v-else :size="13" :stroke-width="2" />
      </button>
      <button
        class="itunes-lcd-button"
        type="button"
        :disabled="disabled"
        :title="$t('itunes_next')"
        @click="$emit('next')"
      >
        <SkipForward :size="14" :stroke-width="2" />
      </button>
    </div>
    <div class="itunes-lcd-info">
      <div class="itunes-lcd-title">
        {{ title || $t("itunes_not_playing") }}
      </div>
      <div class="itunes-lcd-subtitle">{{ subtitle }}</div>
    </div>
    <div class="itunes-lcd-time">
      <div class="itunes-lcd-time-row">
        <span class="itunes-lcd-elapsed">{{ formatTime(elapsed) }}</span>
        <span>/</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
      <input
        class="itunes-lcd-scrubber"
        type="range"
        min="0"
        :max="duration && duration > 0 ? duration : 1"
        step="1"
        :value="Math.min(elapsed, duration && duration > 0 ? duration : 1)"
        :disabled="disabled || !duration"
        :aria-label="$t('itunes_scrubber')"
        @input="onSeekInput"
      />
    </div>
    <div class="itunes-volume">
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        :value="volume ?? 0"
        :disabled="!activePlayerId"
        :aria-label="$t('itunes_volume')"
        @input="onVolumeInput"
      />
    </div>
    <button
      class="itunes-lcd-upnext"
      :class="{ 'itunes-lcd-upnext--active': upNextOpen }"
      type="button"
      :title="$t('itunes_up_next')"
      @click="$emit('toggleUpNext')"
    >
      <ListMusic :size="12" :stroke-width="2" />
      <span>{{ $t("itunes_up_next") }}</span>
    </button>
    <select
      class="itunes-player-select"
      :value="activePlayerId ?? ''"
      :aria-label="$t('itunes_output')"
      :disabled="players.length === 0"
      @change="onPlayerChange"
    >
      <option v-if="!activePlayerId" value="">
        {{ $t("itunes_no_player") }}
      </option>
      <option
        v-for="player in players"
        :key="player.player_id"
        :value="player.player_id"
      >
        {{ player.name }}
      </option>
    </select>
  </div>
</template>

<script lang="ts" setup>
import { formatTime } from "@/helpers/itunes";
import { ListMusic, Pause, Play, SkipBack, SkipForward } from "@lucide/vue";

defineProps<{
  title: string;
  subtitle: string;
  elapsed: number;
  duration: number | null;
  playing: boolean;
  disabled: boolean;
  volume: number | null;
  players: { player_id: string; name: string }[];
  activePlayerId: string | null;
  upNextOpen: boolean;
}>();

const emit = defineEmits<{
  playPause: [];
  previous: [];
  next: [];
  seek: [seconds: number];
  volume: [level: number];
  selectPlayer: [playerId: string];
  toggleUpNext: [];
}>();

const onSeekInput = (event: Event) => {
  emit("seek", Number((event.target as HTMLInputElement).value));
};

const onVolumeInput = (event: Event) => {
  emit("volume", Number((event.target as HTMLInputElement).value));
};

const onPlayerChange = (event: Event) => {
  emit("selectPlayer", (event.target as HTMLSelectElement).value);
};
</script>
