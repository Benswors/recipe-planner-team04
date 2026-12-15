<script setup lang="ts">
import { RouterView } from 'vue-router'
import { AppHeader } from '@/widgets/header'
</script>

<template>
  <a
    class="skip-link"
    href="#main-content"
  >Skip to content</a>
  <AppHeader />
  <main
    id="main-content"
    class="app-layout__main"
    tabindex="-1"
  >
    <RouterView v-slot="{ Component }">
      <KeepAlive include="RecipesPage">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </main>
</template>
