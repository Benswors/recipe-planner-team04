<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { RECIPE_MEAL_TYPES } from '@/entities/recipe'
import { useRecipeTags } from '@/entities/recipe-tag'
import { UiButton, UiField, UiRequestState } from '@/shared/ui'
import type { RecipeFilterValues } from '../model/types'

const props = defineProps<{ value: RecipeFilterValues }>()
const emit = defineEmits<{ apply: [values: RecipeFilterValues] }>()
const formId = 'recipe-filters-' + useId()
const tag = ref(props.value.tag)
const mealType = ref(props.value.mealType)
const { tags, loading, error, refresh } = useRecipeTags()
const selectedTag = computed(() => tags.value.find((option) => (
  option.name.toLowerCase() === tag.value.toLowerCase()
))?.name ?? tag.value)
const unavailableTag = computed(() => selectedTag.value && !tags.value.some((option) => (
  option.name === selectedTag.value
)))

watch([() => props.value.tag, tags], ([nextTag, options]) => {
  tag.value = options.find((option) => option.name.toLowerCase() === nextTag.toLowerCase())?.name
    ?? nextTag
}, { immediate: true })
watch(() => props.value.mealType, (value) => { mealType.value = value })

function reset() {
  tag.value = ''
  mealType.value = ''
}
</script>

<template>
  <UiRequestState
    v-if="loading"
    status="loading"
    title="Loading filters…"
  />
  <UiRequestState
    v-else-if="error"
    status="error"
    title="Filters are unavailable"
    :description="error"
    @retry="refresh"
  />
  <form
    v-else
    class="recipe-filters"
    @submit.prevent="emit('apply', { tag: selectedTag, mealType })"
  >
    <UiField
      :id="formId + '-tag'"
      v-slot="field"
      label="Recipe tag"
    >
      <div class="recipe-filters__select-wrap">
        <select
          :id="field.inputId"
          v-model="tag"
          class="recipe-filters__select"
        >
          <option value="">
            All tags
          </option>
          <option
            v-if="unavailableTag"
            :value="selectedTag"
          >
            {{ selectedTag }} (unavailable)
          </option>
          <option
            v-for="option in tags"
            :key="option.name"
            :value="option.name"
          >
            {{ option.name }}
          </option>
        </select>
      </div>
    </UiField>
    <UiField
      :id="formId + '-meal'"
      v-slot="field"
      label="Meal type"
    >
      <div class="recipe-filters__select-wrap">
        <select
          :id="field.inputId"
          v-model="mealType"
          class="recipe-filters__select"
        >
          <option value="">
            All meals
          </option>
          <option
            v-for="meal in RECIPE_MEAL_TYPES"
            :key="meal"
            :value="meal"
          >
            {{ meal }}
          </option>
        </select>
      </div>
    </UiField>
    <div class="recipe-filters__actions">
      <UiButton
        label="Reset filters"
        variant="secondary"
        @click="reset"
      />
      <UiButton
        label="Apply filters"
        type="submit"
      />
    </div>
  </form>
</template>

<style scoped lang="scss">
.recipe-filters {
  display: grid;
  gap: 24px;

  &__select-wrap {
    position: relative;

    &::after {
      position: absolute;
      top: 50%;
      right: 20px;
      width: 8px;
      height: 8px;
      transform: translateY(-70%) rotate(45deg);
      border-right: 2px solid var(--color-text);
      border-bottom: 2px solid var(--color-text);
      content: '';
      pointer-events: none;
    }
  }

  &__select {
    appearance: none;
    width: 100%;
    min-width: 0;
    min-height: 44px;
    padding: 8px 48px 8px 18px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 12px;
  }
}
</style>
