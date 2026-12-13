<script setup lang="ts">
import { ref, watch } from 'vue'
import { UiButton, UiInput } from '@/shared/ui'

const props = defineProps<{ value: string }>()
const emit = defineEmits<{ submit: [search: string] }>()
const search = ref(props.value)

watch(() => props.value, (value) => { search.value = value })
</script>

<template>
  <form
    class="recipe-search"
    role="search"
    aria-label="Recipe search"
    @submit.prevent="emit('submit', search.trim())"
  >
    <label
      class="recipe-search__label"
      for="recipe-search"
    >Search our recipes</label>
    <UiInput
      id="recipe-search"
      v-model="search"
      class="recipe-search__input"
      type="search"
      name="q"
      maxlength="200"
      placeholder="Search our recipes"
    />
    <UiButton
      class="recipe-search__submit"
      type="submit"
      aria-label="Search recipes"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="10.5"
          cy="10.5"
          r="7"
        />
        <path d="m16 16 5 5" />
      </svg>
    </UiButton>
  </form>
</template>

<style scoped lang="scss">
.recipe-search {
  position: relative;
  width: min(100%, 680px);
  margin-inline: auto;

  &__label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  &__input {
    min-height: 58px;
    padding: 10px 68px 10px 26px;
    border: 0;
    background: var(--color-header);
    font-family: var(--font-heading);
    font-size: 26px;

    &:focus-visible {
      outline-color: var(--color-accent);
    }
  }

  &__submit {
    position: absolute;
    top: 7px;
    right: 9px;
    width: 44px;
    min-height: 44px;
    padding: 10px;
    background: transparent;
    color: var(--color-olive);

    &:enabled:hover { background: var(--color-background); }

    svg {
      width: 24px;
      height: 24px;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
    }
  }
}
</style>
