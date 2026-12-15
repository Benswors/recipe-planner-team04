<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MealPlanDay } from '@/widgets/meal-plan-day'
import { MealPlanForm } from '@/features/meal-plan-form'
import { useMealPlanStore } from '@/entities/meal-plan'
import type { MealPlanInput, MealType } from '@/entities/meal-plan'
import { useRecipes } from '@/entities/recipe'
import { UiButton, UiDialog, UiInput, UiNotice, UiRequestState } from '@/shared/ui'
import { useMealPlanCalendar } from '../model/useMealPlanCalendar'

defineOptions({ name: 'MealPlanPage' })

const route = useRoute()
const router = useRouter()
const store = useMealPlanStore()
const { today, selectedDate, days, heading, weekHeading, selectDate, moveWeek } = useMealPlanCalendar()
const { data, loading, error, refresh } = useRecipes({ limit: 0 })
const recipes = computed(() => data.value?.items ?? [])
const entries = computed(() => store.entries.filter((entry) => entry.date === selectedDate.value))
const canAdd = computed(() => !loading.value && !error.value && recipes.value.length > 0)
const dialogOpen = ref(false)
const pending = ref(false)
const initialValues = ref<Partial<MealPlanInput>>({})
const success = ref('')
const formNotice = ref('')
const requestedRecipe = computed(() => {
  const value = route.query.recipeId
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
})

function openForm(mealType?: MealType, recipeId?: number) {
  if (!canAdd.value || pending.value) return
  const available = recipeId ? recipes.value.some((recipe) => recipe.id === recipeId) : true
  formNotice.value = available ? '' : 'That recipe is unavailable. Please choose another one.'
  initialValues.value = {
    date: selectedDate.value,
    ...(mealType ? { mealType } : {}),
    ...(recipeId && available ? { recipeId } : {}),
  }
  dialogOpen.value = true
}

function closeForm() {
  if (!pending.value) dialogOpen.value = false
}

function saveMeal(values: MealPlanInput) {
  store.addEntry(values)
}

function mealSaved(values: MealPlanInput) {
  pending.value = false
  dialogOpen.value = false
  success.value = 'Meal added to your plan.'
  void selectDate(values.date)
}

watch([requestedRecipe, canAdd, pending], ([recipeId, ready, busy]) => {
  if (!recipeId || !ready || busy) return
  openForm(undefined, recipeId)
  void router.replace({ query: { ...route.query, recipeId: undefined } })
}, { immediate: true })
</script>

<template>
  <div class="meal-plan-page">
    <header class="meal-plan-page__header">
      <div>
        <h1 class="meal-plan-page__title">
          Meal plan
        </h1>
        <p class="meal-plan-page__intro">
          Plan your meals, one day at a time.
        </p>
      </div>
      <UiButton
        label="Add meal"
        :disabled="!canAdd"
        @click="openForm()"
      />
    </header>

    <UiNotice
      v-if="success"
      :message="success"
      dismissible
      @dismiss="success = ''"
    />

    <section
      class="meal-plan-page__calendar"
      aria-label="Meal plan calendar"
    >
      <div class="meal-plan-page__week-header">
        <h2 class="meal-plan-page__week-title">
          {{ weekHeading }}
        </h2>
        <div class="meal-plan-page__navigation">
          <UiButton
            label="‹"
            variant="secondary"
            aria-label="Previous week"
            @click="moveWeek(-1)"
          />
          <UiButton
            label="Today"
            variant="secondary"
            @click="selectDate(today)"
          />
          <UiButton
            label="›"
            variant="secondary"
            aria-label="Next week"
            @click="moveWeek(1)"
          />
        </div>
      </div>
      <div class="meal-plan-page__days">
        <button
          v-for="day in days"
          :key="day.key"
          type="button"
          class="meal-plan-page__day"
          :class="{ 'meal-plan-page__day--selected': day.key === selectedDate }"
          :aria-pressed="day.key === selectedDate"
          :aria-label="day.label"
          @click="selectDate(day.key)"
        >
          <span>{{ day.weekday }}</span>
          <strong>{{ day.number }}</strong>
        </button>
      </div>
      <label class="meal-plan-page__date-picker">
        <span>Choose date</span>
        <UiInput
          id="meal-plan-date"
          type="date"
          :model-value="selectedDate"
          @update:model-value="selectDate"
        />
      </label>
    </section>

    <section :aria-busy="loading">
      <h2 class="meal-plan-page__date-title">
        {{ heading }}
      </h2>
      <UiRequestState
        v-if="loading"
        status="loading"
        title="Loading recipes…"
      />
      <UiRequestState
        v-else-if="error"
        status="error"
        title="Recipes are unavailable"
        :description="error"
        @retry="refresh"
      />
      <UiRequestState
        v-else-if="!entries.length"
        status="empty"
        title="Nothing planned for this day"
        description="Choose a recipe and add your first meal."
      >
        <UiButton
          label="Add a meal"
          :disabled="!canAdd"
          @click="openForm()"
        />
      </UiRequestState>
      <MealPlanDay
        v-else
        :entries="entries"
        :disabled="!canAdd"
        :recipes="recipes"
        @add="openForm"
      />
    </section>

    <UiDialog
      v-model:open="dialogOpen"
      title="Add to meal plan"
      :busy="pending"
    >
      <UiNotice
        v-if="formNotice"
        :message="formNotice"
        tone="error"
        class="meal-plan-page__form-notice"
      />
      <MealPlanForm
        v-if="dialogOpen"
        :recipes="recipes"
        :initial-values="initialValues"
        :save="saveMeal"
        @pending="pending = $event"
        @saved="mealSaved"
        @cancel="closeForm"
      />
    </UiDialog>
  </div>
</template>

<style scoped lang="scss">
.meal-plan-page {
  display: grid;
  gap: 32px;

  &__header,
  &__week-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
  }

  &__title { margin: 0; font-size: clamp(44px, 5vw, 64px); }
  &__intro { margin: 12px 0 0; color: var(--color-muted); }

  &__calendar {
    display: grid;
    padding: 24px;
    gap: 24px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-card);
    background: var(--color-surface);
  }

  &__week-title { margin: 0; font-size: 28px; }
  &__navigation { display: flex; flex-wrap: wrap; gap: 8px; }
  &__days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; }

  &__day {
    display: grid;
    min-width: 0;
    padding: 12px 4px;
    gap: 4px;
    border: 1px solid transparent;
    border-radius: 16px;
    background: transparent;
    color: var(--color-text);
    cursor: pointer;

    span { font-size: 16px; }
    strong { font-size: 24px; font-weight: 600; }
    &:hover { border-color: var(--color-olive); }
    &--selected { background: var(--color-accent); }
  }

  &__date-picker {
    display: grid;
    width: min(100%, 220px);
    gap: 6px;
    font-size: 16px;
  }

  &__date-title { margin: 0 0 24px; font-size: clamp(28px, 4vw, 36px); }
  &__form-notice { margin-bottom: 20px; }
}

@media (max-width: 480px) {
  .meal-plan-page {
    &__calendar { padding: 16px; }
    &__days { gap: 2px; }
    &__day { border-radius: 12px; }
    &__day span { font-size: 13px; }
  }
}
</style>
