<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import type { Recipe } from '../model/types'

const props = defineProps<{ recipe: Recipe }>()
const imageFailed = ref(false)

watch(() => props.recipe.imageUrl, () => {
  imageFailed.value = false
})
</script>

<template>
  <article class="recipe-card">
    <div class="recipe-card__media">
      <RouterLink
        class="recipe-card__image-link"
        :to="'/recipes/' + recipe.id"
        :aria-label="recipe.name"
      >
        <img
          v-if="!imageFailed"
          class="recipe-card__image"
          :src="recipe.imageUrl"
          :alt="recipe.name"
          loading="lazy"
          decoding="async"
          width="300"
          height="400"
          @error="imageFailed = true"
        >
        <span
          v-else
          class="recipe-card__fallback"
        >Image unavailable</span>
      </RouterLink>
      <span class="recipe-card__time">
        <svg
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="10"
            cy="10"
            r="7"
          />
          <path d="M10 6v4l3 2" />
        </svg>
        {{ recipe.totalTimeMinutes }} min
      </span>
      <div
        v-if="$slots.overlay"
        class="recipe-card__overlay"
      >
        <slot
          name="overlay"
          :recipe="recipe"
        />
      </div>
    </div>
    <div class="recipe-card__content">
      <h2 class="recipe-card__title">
        <RouterLink :to="'/recipes/' + recipe.id">{{ recipe.name }}</RouterLink>
      </h2>
      <div
        v-if="$slots.actions"
        class="recipe-card__actions"
      >
        <slot
          name="actions"
          :recipe="recipe"
        />
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.recipe-card {
  min-width: 0;
  overflow: hidden;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: 0 3px 6px rgb(26 33 22 / 7%);

  &__media {
    position: relative;
    aspect-ratio: 3 / 4;
    background: var(--color-border);
  }

  &__image-link {
    display: block;
    width: 100%;
    height: 100%;
    text-decoration: none;

    &:focus-visible {
      outline-offset: -5px;
    }
  }

  &__image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__fallback {
    display: grid;
    place-items: center;
    height: 100%;
    padding: 20px;
    color: var(--color-muted);
    text-align: center;
  }

  &__time {
    position: absolute;
    bottom: 16px;
    left: 16px;
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    gap: 4px;
    border-radius: 6px;
    background: var(--color-surface);
    font-size: 14px;
    font-weight: 600;
    pointer-events: none;

    svg {
      width: 16px;
      height: 16px;
      stroke: var(--color-olive);
      stroke-width: 1.5;
      stroke-linecap: round;
    }
  }

  &__overlay {
    position: absolute;
    top: 12px;
    right: 12px;
  }

  &__content { padding: 12px 16px 18px; }

  &__title {
    margin: 0;
    font-size: 26px;
    line-height: 1.15;

    a {
      text-decoration: none;

      &:hover { text-decoration: underline; }
    }
  }

  &__actions {
    display: grid;
    margin-top: 16px;
  }
}
</style>
