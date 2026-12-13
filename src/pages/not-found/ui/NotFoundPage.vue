<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section
    class="not-found"
    aria-labelledby="not-found-title"
  >
    <p class="not-found__code">
      404
    </p>
    <h1
      id="not-found-title"
      class="not-found__title"
    >
      Page not found
    </h1>
    <p class="not-found__description">
      The page you're looking for doesn't exist.
    </p>
    <RouterLink
      class="not-found__link"
      to="/recipes"
    >
      Back to recipes
    </RouterLink>
  </section>
</template>

<style scoped lang="scss">
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: clamp(40px, 10vh, 120px);
  text-align: center;

  &__code {
    margin: 0 0 12px;
    color: var(--color-olive);
    font-family: var(--font-heading);
    font-size: clamp(88px, 14vw, 140px);
    line-height: 1;
  }

  &__title {
    margin: 0;
    font-size: clamp(36px, 5vw, 52px);
  }

  &__description {
    margin-block: 20px 28px;
    color: var(--color-muted);
  }

  &__link {
    padding: 10px 28px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    font-weight: 600;
    text-decoration: none;

    &:hover {
      background: var(--color-accent-hover);
    }
  }
}
</style>
