<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { RouterView } from 'vue-router'
import { AppHeader } from '@/widgets/header'

const mainContent = useTemplateRef<HTMLElement>('mainContent')

function skipToContent() {
  mainContent.value?.focus()
  mainContent.value?.scrollIntoView()
}
</script>

<template>
  <a
    class="skip-link"
    href="#main-content"
    @click.prevent="skipToContent"
  >Skip to content</a>
  <AppHeader />
  <main
    id="main-content"
    ref="mainContent"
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
