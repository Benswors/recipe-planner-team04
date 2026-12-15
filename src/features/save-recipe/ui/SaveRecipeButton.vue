<script setup lang="ts">
import { computed } from 'vue'
import { useSavedRecipesStore } from '@/entities/recipe'
import { UiButton } from '@/shared/ui'

const props = withDefaults(defineProps<{
  recipeId: number
  recipeName: string
  iconOnly?: boolean
}>(), { iconOnly: false })

const store = useSavedRecipesStore()
const saved = computed(() => store.isSaved(props.recipeId))
const actionLabel = computed(() => saved.value
  ? `Remove ${props.recipeName} from favorites`
  : `Save ${props.recipeName} to favorites`)

function toggleSaved() {
  if (saved.value) {
    store.removeRecipe(props.recipeId)
  } else {
    store.saveRecipe(props.recipeId)
  }
}
</script>

<template>
  <UiButton
    class="save-recipe"
    :class="{
      'save-recipe--icon': iconOnly,
      'save-recipe--saved': saved,
    }"
    variant="secondary"
    :aria-label="actionLabel"
    :aria-pressed="saved"
    :title="actionLabel"
    @click="toggleSaved"
  >
    <svg
      class="save-recipe__icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z" />
    </svg>
    <span v-if="!iconOnly">{{ saved ? 'Saved' : 'Save recipe' }}</span>
  </UiButton>
</template>

<style scoped lang="scss">
.save-recipe {
  min-height: 46px;

  &--saved {
    background: var(--color-surface);
  }

  &--icon {
    width: 44px;
    min-height: 44px;
    padding: 0;
    border-color: transparent;
    background: var(--color-surface);
    box-shadow: 0 2px 6px rgb(26 33 22 / 10%);

    @media (hover: hover) {
      &:enabled:hover {
        background: var(--color-accent);
      }
    }
  }

  &__icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.5;
  }

  &--saved &__icon {
    fill: currentColor;
  }
}
</style>
