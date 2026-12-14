<script setup lang="ts">
import { RecipeCard } from '@/entities/recipe'
import type { Recipe } from '@/entities/recipe'

defineProps<{ recipes: Recipe[] }>()
</script>

<template>
  <ul class="recipe-list">
    <li
      v-for="recipe in recipes"
      :key="recipe.id"
      class="recipe-list__item"
    >
      <RecipeCard :recipe="recipe">
        <template
          v-if="$slots.overlay"
          #overlay="scope"
        >
          <slot
            name="overlay"
            v-bind="scope"
          />
        </template>
        <template
          v-if="$slots.actions"
          #actions="scope"
        >
          <slot
            name="actions"
            v-bind="scope"
          />
        </template>
      </RecipeCard>
    </li>
  </ul>
</template>

<style scoped lang="scss">
.recipe-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  gap: 24px;
  list-style: none;

  &__item { min-width: 0; }
}

@media (max-width: 1050px) {
  .recipe-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 760px) {
  .recipe-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
}

@media (max-width: 480px) {
  .recipe-list { grid-template-columns: minmax(0, 1fr); }
}
</style>
