<template>
  <div class="flex min-w-0 items-center gap-2">
    <component :is="icon" :size="16" class="flex-none" aria-hidden="true" />
    <span class="flex min-w-0 items-center gap-2 whitespace-nowrap">
      <!-- a first fact that is more than text, such as a link; it gives way
           first, as it is the longest -->
      <span v-if="$slots.lead" class="min-w-0 truncate">
        <slot name="lead" />
      </span>
      <template v-for="(fact, index) in heroFacts" :key="index">
        <span
          v-if="index > 0 || $slots.lead"
          class="size-[3px] flex-none rounded-full bg-current opacity-60"
          aria-hidden="true"
        ></span>
        <!-- the last fact gives way when the line runs out of room, unless a
             lead does -->
        <span
          :class="
            !$slots.lead && index === heroFacts.length - 1
              ? 'min-w-0 truncate'
              : 'flex-none'
          "
          :title="fact.title"
        >
          {{ fact.text }}
        </span>
      </template>
    </span>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import { computed } from "vue";

/**
 * A hero fact: plain text, or text that carries a hover title — such as a
 * labeled date whose hover shows the full date and time.
 */
export type HeroFact = string | { text: string; title?: string };

export interface Props {
  icon: Component;
  // e.g. [album, "185 tracks", "11 h 44 min"], separated by dots
  facts: HeroFact[];
}
const props = defineProps<Props>();

// plain strings normalized so the template reads one shape
const heroFacts = computed(() =>
  props.facts.map((fact) => (typeof fact === "string" ? { text: fact } : fact)),
);
</script>
