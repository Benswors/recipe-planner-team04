<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { SaveRecipeButton } from '@/features/save-recipe'
import { useRecipe } from '@/entities/recipe'
import { UiRequestState } from '@/shared/ui'

defineOptions({ name: 'RecipeDetailsPage' })

const route = useRoute()
const recipeId = computed(() => {
  const value = route.params.id
  return typeof value === 'string' ? value : undefined
})
const { data: recipe, loading, error, notFound, refresh } = useRecipe(recipeId)
const imageFailed = ref(false)
const tags = computed(() => recipe.value
  ? [...new Set([...recipe.value.mealTypes, ...recipe.value.tags])]
  : [])
const times = computed(() => recipe.value ? [
  { label: 'Total', minutes: recipe.value.totalTimeMinutes },
  { label: 'Prep', minutes: recipe.value.prepTimeMinutes },
  { label: 'Cook', minutes: recipe.value.cookTimeMinutes },
] : [])

watch(() => recipe.value?.imageUrl, () => { imageFailed.value = false })
</script>

<template>
  <div class="recipe-details">
    <RouterLink
      class="recipe-details__back"
      :to="route.meta.returnToCatalog ?? { name: 'recipes' }"
    >
      <span aria-hidden="true">←</span> All recipes
    </RouterLink>

    <UiRequestState
      v-if="loading"
      status="loading"
      title="Loading recipe…"
    />
    <UiRequestState
      v-else-if="error"
      status="error"
      title="Recipe unavailable"
      :description="error"
      @retry="refresh"
    />
    <UiRequestState
      v-else-if="notFound"
      status="empty"
      title="Recipe not found"
      description="This recipe does not exist or is no longer available."
    />

    <article
      v-else-if="recipe"
      aria-labelledby="recipe-title"
    >
      <div class="recipe-details__overview">
        <div class="recipe-details__photo">
          <img
            v-if="recipe.imageUrl && !imageFailed"
            class="recipe-details__image"
            :src="recipe.imageUrl"
            :alt="recipe.name"
            width="600"
            height="720"
            @error="imageFailed = true"
          >
          <p
            v-else
            class="recipe-details__image-fallback"
          >
            Photo unavailable
          </p>
        </div>

        <div class="recipe-details__summary">
          <p class="recipe-details__cuisine">
            {{ recipe.cuisine }} cuisine
          </p>
          <h1
            id="recipe-title"
            class="recipe-details__title"
          >
            {{ recipe.name }}
          </h1>
          <ul
            v-if="tags.length"
            class="recipe-details__tags"
            aria-label="Recipe tags"
          >
            <li
              v-for="tag in tags"
              :key="tag"
              class="recipe-details__tag"
            >
              {{ tag }}
            </li>
          </ul>
          <p class="recipe-details__rating">
            <span
              class="recipe-details__star"
              aria-hidden="true"
            >★</span>
            <span>{{ recipe.rating }} out of 5 · {{ recipe.reviewCount }} reviews</span>
          </p>

          <dl class="recipe-details__times">
            <div
              v-for="time in times"
              :key="time.label"
              class="recipe-details__time"
            >
              <dt>{{ time.label }}</dt>
              <dd>{{ time.minutes }} <span>min</span></dd>
            </div>
          </dl>
          <dl class="recipe-details__facts">
            <div>
              <dt>Servings</dt>
              <dd>{{ recipe.servings }}</dd>
            </div>
            <div>
              <dt>Difficulty</dt>
              <dd class="recipe-details__difficulty">
                {{ recipe.difficulty }}
              </dd>
            </div>
          </dl>
          <div class="recipe-details__actions">
            <RouterLink
              class="recipe-details__plan-link"
              :to="{ name: 'meal-plan', query: { recipeId: String(recipe.id) } }"
            >
              Add to meal plan
            </RouterLink>
            <SaveRecipeButton
              :recipe-id="recipe.id"
              :recipe-name="recipe.name"
            />
          </div>
        </div>
      </div>

      <div class="recipe-details__instructions">
        <section
          class="recipe-details__ingredients"
          aria-labelledby="ingredients-title"
        >
          <h2 id="ingredients-title">
            Ingredients
          </h2>
          <p class="recipe-details__servings">
            For {{ recipe.servings }} servings
          </p>
          <ul
            v-if="recipe.ingredients.length"
            class="recipe-details__ingredient-list"
          >
            <li
              v-for="(ingredient, index) in recipe.ingredients"
              :key="index"
            >
              {{ ingredient }}
            </li>
          </ul>
          <p v-else>
            No ingredients provided for this recipe.
          </p>
        </section>

        <section
          class="recipe-details__directions"
          aria-labelledby="directions-title"
        >
          <h2 id="directions-title">
            Directions
          </h2>
          <ol
            v-if="recipe.steps.length"
            class="recipe-details__step-list"
          >
            <li
              v-for="(step, index) in recipe.steps"
              :key="index"
            >
              {{ step }}
            </li>
          </ol>
          <p v-else>
            No directions provided for this recipe.
          </p>
        </section>
      </div>
    </article>
  </div>
</template>

<style scoped lang="scss">
.recipe-details {
  max-width: 1200px;
  margin-inline: auto;

  &__back {
    display: inline-flex;
    align-items: center;
    margin-bottom: 32px;
    gap: 10px;
    color: var(--color-olive);
    text-decoration: none;
  }

  &__overview {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
    gap: clamp(28px, 5vw, 72px);
  }

  &__photo {
    overflow: hidden;
    aspect-ratio: 5 / 6;
    border-radius: var(--radius-card);
    background: var(--color-border);
  }

  &__image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__image-fallback {
    display: grid;
    height: 100%;
    margin: 0;
    padding: 24px;
    place-items: center;
    color: var(--color-muted);
  }

  &__cuisine {
    margin: 0 0 12px;
    color: var(--color-olive);
  }

  &__title {
    margin: 0 0 24px;
    font-size: clamp(40px, 4.5vw, 62px);
    overflow-wrap: anywhere;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    gap: 8px;
    list-style: none;
  }

  &__tag {
    padding: 4px 16px;
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    font-size: 15px;
  }

  &__rating {
    display: flex;
    align-items: baseline;
    margin-block: 24px 32px;
    gap: 10px;
    font-size: 16px;
  }

  &__star {
    color: var(--color-olive);
    font-size: 23px;
  }

  &__times {
    display: flex;
    flex-wrap: wrap;
    margin: 0 0 28px;
    gap: 16px;
  }

  &__time {
    display: flex;
    width: 100px;
    min-height: 100px;
    flex-direction: column-reverse;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--color-border);
    border-radius: 50%;
    background: var(--color-surface);

    dt {
      color: var(--color-muted);
      font-size: 15px;
    }

    dd {
      margin: 0;
      font-size: 26px;
      line-height: 1.3;
    }

    span {
      font-size: 14px;
    }
  }

  &__facts {
    display: flex;
    margin: 0 0 28px;
    gap: 48px;

    dt {
      color: var(--color-muted);
      font-size: 15px;
    }

    dd {
      margin: 4px 0 0;
    }
  }

  &__difficulty {
    text-transform: capitalize;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  &__plan-link {
    display: inline-flex;
    min-height: 46px;
    align-items: center;
    justify-content: center;
    padding: 8px 28px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    font-weight: 600;
    text-align: center;
    text-decoration: none;
  }

  &__instructions {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
    margin-top: 64px;
    padding-top: 40px;
    border-top: 1px solid var(--color-border);
    gap: clamp(32px, 6vw, 88px);

    h2 {
      margin: 0 0 24px;
      font-size: 40px;
    }
  }

  &__servings {
    margin: -12px 0 24px;
    color: var(--color-muted);
  }

  &__ingredient-list {
    margin: 0;
    padding-left: 22px;

    li {
      padding-left: 6px;
      margin-bottom: 12px;
      overflow-wrap: anywhere;
    }

    li::marker {
      color: var(--color-olive);
    }
  }

  &__step-list {
    margin: 0;
    padding-left: 28px;

    li {
      padding-left: 12px;
      margin-bottom: 24px;
      overflow-wrap: anywhere;
    }

    li::marker {
      color: var(--color-olive);
      font-size: 22px;
      font-weight: 600;
    }
  }

  @media (hover: hover) {
    &__back:hover {
      text-decoration: underline;
    }

    &__plan-link:hover {
      background: var(--color-accent-hover);
    }
  }

  @media (max-width: 700px) {
    &__overview,
    &__instructions {
      grid-template-columns: minmax(0, 1fr);
    }

    &__photo {
      max-height: 480px;
    }

    &__instructions {
      margin-top: 40px;
      padding-top: 32px;
    }

    &__times {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      max-width: 288px;
      gap: 12px;
    }

    &__time {
      width: 100%;
      min-height: 0;
      aspect-ratio: 1;
    }
  }
}
</style>
