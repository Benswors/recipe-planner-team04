<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const menuOpen = ref(false)
const menuButton = useTemplateRef<HTMLButtonElement>('menuButton')
const header = useTemplateRef<HTMLElement>('header')
const mobileNavigation = useTemplateRef<HTMLElement>('mobileNavigation')
let mobileQuery: MediaQueryList | undefined

const navigation = [
  { label: 'Recipes', to: '/recipes' },
  { label: 'Favorites', to: '/favorites' },
  { label: 'Meal plan', to: '/meal-plan' },
]

async function toggleMenu() {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) {
    await nextTick()
    mobileNavigation.value?.querySelector<HTMLAnchorElement>('a')?.focus()
  }
}

function closeMenu(event: KeyboardEvent) {
  if (!menuOpen.value) return
  event.preventDefault()
  event.stopPropagation()
  menuOpen.value = false
  menuButton.value?.focus()
}

function closeOutside(event: PointerEvent) {
  if (event.target instanceof Node && !header.value?.contains(event.target)) {
    menuOpen.value = false
  }
}

function closeOnFocusLeave(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !header.value?.contains(event.relatedTarget)) {
    menuOpen.value = false
  }
}

function viewportChanged(event: MediaQueryListEvent) {
  if (event.matches) return
  const hadFocus = mobileNavigation.value?.contains(document.activeElement)
  menuOpen.value = false
  if (hadFocus) header.value?.querySelector<HTMLAnchorElement>('.app-header__brand')?.focus()
}

watch(() => route.fullPath, async () => {
  const wasOpen = menuOpen.value
  menuOpen.value = false
  if (wasOpen) {
    await nextTick()
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }
})

onMounted(() => {
  document.addEventListener('pointerdown', closeOutside)
  mobileQuery = window.matchMedia('(max-width: 900px)')
  mobileQuery.addEventListener('change', viewportChanged)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeOutside)
  mobileQuery?.removeEventListener('change', viewportChanged)
})
</script>

<template>
  <header
    ref="header"
    class="app-header"
    @keydown.esc="closeMenu"
    @focusout="closeOnFocusLeave"
  >
    <div class="app-header__inner">
      <button
        ref="menuButton"
        class="app-header__menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        :aria-label="menuOpen ? 'Close navigation' : 'Open navigation'"
        aria-controls="mobile-navigation"
        @click="toggleMenu"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            v-if="menuOpen"
            d="m6 6 12 12M18 6 6 18"
          />
          <path
            v-else
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      <nav
        class="app-header__navigation"
        aria-label="Main navigation"
      >
        <RouterLink
          class="app-header__browse"
          to="/recipes"
          aria-label="Browse recipes"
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
        </RouterLink>
        <RouterLink
          v-for="item in navigation.slice(0, 2)"
          :key="item.to"
          :to="item.to"
          class="app-header__link"
          exact-active-class="app-header__link--active"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <RouterLink
        class="app-header__brand"
        to="/recipes"
      >
        Recipe Planner
      </RouterLink>

      <RouterLink
        class="app-header__plan"
        to="/meal-plan"
        aria-label="Meal plan"
      >
        <span>Meal plan</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="5"
            width="16"
            height="16"
            rx="2"
          />
          <path d="M8 3v4m8-4v4M4 11h16" />
        </svg>
      </RouterLink>
    </div>

    <nav
      v-show="menuOpen"
      id="mobile-navigation"
      ref="mobileNavigation"
      class="app-header__mobile-navigation"
      aria-label="Mobile navigation"
    >
      <RouterLink
        v-for="item in navigation"
        :key="item.to"
        :to="item.to"
        class="app-header__link"
        exact-active-class="app-header__link--active"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  position: relative;
  z-index: 10;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-header);

  &__inner {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    min-height: calc(var(--header-height) - 1px);
    max-width: var(--page-width);
    margin-inline: auto;
    padding-inline: 32px;
    gap: 24px;
  }

  &__navigation {
    display: flex;
    align-items: center;
    gap: 28px;
  }

  &__link,
  &__brand,
  &__browse,
  &__plan {
    text-decoration: none;
  }

  &__link {
    font-family: var(--font-heading);
    font-size: 26px;
    line-height: 1.2;

    &:hover,
    &--active {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 6px;
    }
  }

  &__brand {
    justify-self: center;
    white-space: nowrap;
    font-family: var(--font-heading);
    font-size: 46px;
    line-height: 1;
    letter-spacing: -1.5px;
  }

  &__browse {
    display: flex;
    padding: 4px;
  }

  svg {
    width: 24px;
    height: 24px;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &__plan {
    justify-self: end;
    padding: 9px 26px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    font-size: 20px;
    font-weight: 600;
    white-space: nowrap;

    &:hover {
      background: var(--color-accent-hover);
    }

    svg {
      display: none;
    }
  }

  &__menu-toggle,
  &__mobile-navigation {
    display: none;
  }
}

@media (max-width: 900px) {
  .app-header {
    &__inner {
      grid-template-columns: 44px minmax(0, 1fr) 44px;
      padding-inline: var(--page-gutter);
      gap: 8px;
    }

    &__navigation {
      display: none;
    }

    &__brand {
      font-size: clamp(30px, 5vw, 40px);
      letter-spacing: -1px;
    }

    &__menu-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      padding: 8px;
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }

    &__plan {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      padding: 8px;
      background: transparent;

      span {
        display: none;
      }

      svg {
        display: block;
      }
    }

    &__mobile-navigation {
      position: absolute;
      inset: 100% 0 auto;
      display: flex;
      flex-direction: column;
      padding: 20px var(--page-gutter) 28px;
      gap: 12px;
      border-bottom: 1px solid var(--color-border);
      background: var(--color-header);

      .app-header__link {
        display: flex;
        min-height: 44px;
        align-items: center;
      }
    }
  }
}
</style>
