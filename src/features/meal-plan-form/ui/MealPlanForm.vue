<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useForm } from 'vee-validate'
import { MEAL_TYPES } from '@/entities/meal-plan'
import type { MealPlanInput } from '@/entities/meal-plan'
import type { Recipe } from '@/entities/recipe'
import { UiButton, UiField, UiInput, UiNotice } from '@/shared/ui'
import { createMealPlanValidationSchema, createMealPlanValues } from '../model/schema'

const props = withDefaults(defineProps<{
  recipes: Recipe[]
  initialValues?: Partial<MealPlanInput>
  save: (values: MealPlanInput) => void | Promise<void>
  submitLabel?: string
}>(), { initialValues: () => ({}), submitLabel: 'Add to meal plan' })

const emit = defineEmits<{
  saved: [values: MealPlanInput]
  cancel: []
  dirty: [value: boolean]
  pending: [value: boolean]
}>()

const formId = 'meal-plan-' + useId()
const recipes = computed(() => props.recipes)
const schema = computed(() => (
  createMealPlanValidationSchema(recipes.value.map((recipe) => recipe.id))
))
const { defineField, errors, meta, isSubmitting, handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: createMealPlanValues(props.initialValues),
})
const [recipeId, recipeAttrs] = defineField('recipeId')
const [date, dateAttrs] = defineField('date')
const [mealType, mealTypeAttrs] = defineField('mealType')
const [portions, portionsAttrs] = defineField('portions')
const [note, noteAttrs] = defineField('note')
const submitError = ref('')
const saved = ref(false)
const canSubmit = computed(() => (
  meta.value.valid && (recipeId.value ?? 0) > 0 && !isSubmitting.value && !saved.value
))

watch(() => meta.value.dirty, (dirty) => {
  emit('dirty', dirty)
  if (dirty) saved.value = false
}, { flush: 'sync' })
watch(isSubmitting, (pending) => emit('pending', pending), { flush: 'sync' })

const saveForm = handleSubmit(async (values) => {
  submitError.value = ''

  try {
    await nextTick()
    await props.save(values)
    resetForm({ values })
    saved.value = true
    emit('saved', values)
  } catch {
    submitError.value = 'Your meal could not be saved. Please try again.'
  }
})

function submit() {
  if (isSubmitting.value || saved.value) return
  void saveForm()
}
</script>

<template>
  <form
    class="meal-plan-form"
    novalidate
    :aria-busy="isSubmitting"
    @submit.prevent="submit"
  >
    <UiNotice
      v-if="submitError"
      :message="submitError"
      tone="error"
    />
    <fieldset
      class="meal-plan-form__fields"
      :disabled="isSubmitting"
    >
      <UiField
        :id="formId + '-recipe'"
        v-slot="field"
        label="Recipe"
        :error="errors.recipeId"
        required
      >
        <div class="meal-plan-form__select-wrap">
          <select
            :id="field.inputId"
            v-model="recipeId"
            v-bind="recipeAttrs"
            class="meal-plan-form__control meal-plan-form__control--select"
            :aria-describedby="field.describedBy"
            :aria-invalid="field.invalid || undefined"
            required
          >
            <option
              :value="0"
              disabled
            >
              Choose a recipe
            </option>
            <option
              v-for="recipe in recipes"
              :key="recipe.id"
              :value="recipe.id"
            >
              {{ recipe.name }}
            </option>
          </select>
        </div>
      </UiField>
      <div class="meal-plan-form__row">
        <UiField
          :id="formId + '-date'"
          v-slot="field"
          label="Date"
          :error="errors.date"
          required
        >
          <UiInput
            :id="field.inputId"
            v-model="date"
            v-bind="dateAttrs"
            type="date"
            :aria-describedby="field.describedBy"
            :invalid="field.invalid"
            required
          />
        </UiField>
        <UiField
          :id="formId + '-meal'"
          v-slot="field"
          label="Meal"
          :error="errors.mealType"
          required
        >
          <div class="meal-plan-form__select-wrap">
            <select
              :id="field.inputId"
              v-model="mealType"
              v-bind="mealTypeAttrs"
              class="meal-plan-form__control meal-plan-form__control--select"
              :aria-describedby="field.describedBy"
              :aria-invalid="field.invalid || undefined"
              required
            >
              <option
                v-for="meal in MEAL_TYPES"
                :key="meal.value"
                :value="meal.value"
              >
                {{ meal.label }}
              </option>
            </select>
          </div>
        </UiField>
      </div>
      <UiField
        :id="formId + '-portions'"
        v-slot="field"
        label="Portions"
        :error="errors.portions"
        required
      >
        <input
          :id="field.inputId"
          v-model.number="portions"
          v-bind="portionsAttrs"
          class="meal-plan-form__control"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
          :aria-describedby="field.describedBy"
          :aria-invalid="field.invalid || undefined"
          required
        >
      </UiField>
      <UiField
        :id="formId + '-note'"
        v-slot="field"
        label="Note"
        hint="Optional, up to 500 characters."
        :error="errors.note"
      >
        <textarea
          :id="field.inputId"
          v-model="note"
          v-bind="noteAttrs"
          class="meal-plan-form__control meal-plan-form__control--note"
          rows="3"
          maxlength="500"
          placeholder="Anything to remember?"
          :aria-describedby="field.describedBy"
          :aria-invalid="field.invalid || undefined"
        />
      </UiField>
    </fieldset>
    <div class="meal-plan-form__actions">
      <UiButton
        label="Cancel"
        variant="secondary"
        :disabled="isSubmitting"
        @click="emit('cancel')"
      />
      <UiButton
        :label="submitLabel"
        type="submit"
        :loading="isSubmitting"
        :disabled="!canSubmit"
      />
    </div>
  </form>
</template>

<style scoped lang="scss">
.meal-plan-form {
  display: grid;
  gap: 24px;

  &__fields {
    display: grid;
    min-width: 0;
    margin: 0;
    padding: 0;
    gap: 20px;
    border: 0;
  }

  &__row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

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

  &__control {
    width: 100%;
    min-width: 0;
    min-height: 44px;
    padding: 8px 18px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;

    &[aria-invalid='true'] { border-color: var(--color-error); }
    &--select { appearance: none; padding-right: 48px; }
    &--note { border-radius: 16px; resize: vertical; }

    &:disabled {
      background: var(--color-background);
      color: var(--color-muted);
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .meal-plan-form__row { grid-template-columns: minmax(0, 1fr); }
}
</style>
