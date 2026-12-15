<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MEAL_TYPES } from '@/entities/meal-plan'
import type { MealPlanEntry, MealType } from '@/entities/meal-plan'
import type { Recipe } from '@/entities/recipe'
import { UiButton } from '@/shared/ui'

const props = defineProps<{ entries: MealPlanEntry[], recipes: Recipe[], disabled?: boolean }>()
const emit = defineEmits<{
  add: [mealType: MealType]
  edit: [entry: MealPlanEntry]
  remove: [entry: MealPlanEntry]
}>()
const recipesById = computed(() => new Map(props.recipes.map((recipe) => [recipe.id, recipe])))
const groups = computed(() => MEAL_TYPES.map((meal) => ({
  ...meal,
  entries: props.entries.filter((entry) => entry.mealType === meal.value),
})))
</script>

<template>
  <div class="meal-plan-day">
    <section
      v-for="meal in groups"
      :key="meal.value"
      class="meal-plan-day__group"
      :aria-label="meal.label"
    >
      <header class="meal-plan-day__header">
        <h3 class="meal-plan-day__title">
          {{ meal.label }}
        </h3>
        <UiButton
          label="+ Add"
          variant="secondary"
          :aria-label="'Add ' + meal.value"
          :disabled="disabled"
          @click="emit('add', meal.value)"
        />
      </header>
      <p
        v-if="!meal.entries.length"
        class="meal-plan-day__empty"
      >
        No meals yet.
      </p>
      <ul
        v-else
        class="meal-plan-day__list"
      >
        <li
          v-for="entry in meal.entries"
          :key="entry.id"
          class="meal-plan-day__entry"
        >
          <img
            v-if="recipesById.has(entry.recipeId)"
            class="meal-plan-day__image"
            :src="recipesById.get(entry.recipeId)?.imageUrl"
            alt=""
            width="88"
            height="88"
            loading="lazy"
          >
          <div class="meal-plan-day__content">
            <RouterLink
              v-if="recipesById.has(entry.recipeId)"
              class="meal-plan-day__recipe"
              :to="'/recipes/' + entry.recipeId"
            >
              {{ recipesById.get(entry.recipeId)?.name }}
            </RouterLink>
            <span
              v-else
              class="meal-plan-day__recipe"
            >Recipe unavailable (#{{ entry.recipeId }})</span>
            <p class="meal-plan-day__portions">
              {{ entry.portions }} {{ entry.portions === 1 ? 'portion' : 'portions' }}
            </p>
            <p
              v-if="entry.note"
              class="meal-plan-day__note"
            >
              {{ entry.note }}
            </p>
            <div class="meal-plan-day__actions">
              <UiButton
                label="Edit"
                variant="secondary"
                :aria-label="'Edit ' + (recipesById.get(entry.recipeId)?.name ?? 'meal')"
                :disabled="disabled"
                @click="emit('edit', entry)"
              />
              <UiButton
                label="Remove"
                variant="secondary"
                :aria-label="'Remove ' + (recipesById.get(entry.recipeId)?.name ?? 'meal')"
                :disabled="disabled"
                @click="emit('remove', entry)"
              />
            </div>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped lang="scss">
.meal-plan-day {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;

  &__group {
    min-width: 0;
    padding: 24px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-card);
    background: var(--color-surface);
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__title { margin: 0; font-size: 32px; }
  &__empty { margin: 24px 0 0; color: var(--color-muted); }
  &__list { display: grid; margin: 24px 0 0; padding: 0; gap: 24px; list-style: none; }
  &__entry { display: flex; align-items: flex-start; gap: 16px; }
  &__image { flex: none; border-radius: 12px; object-fit: cover; }
  &__content { min-width: 0; overflow-wrap: anywhere; }
  &__recipe { font-family: var(--font-heading); font-size: 26px; line-height: 1.2; }
  &__portions { margin: 6px 0 0; color: var(--color-muted); font-size: 16px; }
  &__actions { display: flex; flex-wrap: wrap; margin-top: 12px; gap: 8px; }
  &__note { margin: 8px 0 0; white-space: pre-wrap; }
}

@media (max-width: 760px) {
  .meal-plan-day { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 400px) {
  .meal-plan-day {
    &__group { padding: 18px; }
    &__entry { flex-direction: column; }
  }
}
</style>
