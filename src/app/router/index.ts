import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    warnOnUnsavedChanges?: boolean
    returnToCatalog?: string
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: { name: 'recipes' },
  },
  {
    path: '/recipes',
    name: 'recipes',
    component: () => import('@/pages/recipes').then((page) => page.RecipesPage),
  },
  {
    path: '/recipes/:id',
    name: 'recipe-details',
    component: () => import('@/pages/recipe-details').then((page) => page.RecipeDetailsPage),
  },
  {
    path: '/favorites',
    name: 'favorites',
    component: () => import('@/pages/saved-recipes').then((page) => page.SavedRecipesPage),
  },
  {
    path: '/meal-plan',
    name: 'meal-plan',
    meta: { warnOnUnsavedChanges: true },
    component: () => import('@/pages/meal-plan').then((page) => page.MealPlanPage),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found').then((page) => page.NotFoundPage),
  },
]

let catalogPosition: { path: string, left: number, top: number } | undefined

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (
      to.name === 'recipes' && from.name === 'recipe-details' &&
      to.fullPath === catalogPosition?.path
    ) {
      return { left: catalogPosition.left, top: catalogPosition.top }
    }
    return { top: 0 }
  },
})

router.beforeEach((to, from) => {
  if (from.name === 'recipes' && to.name !== 'recipes') {
    catalogPosition = { path: from.fullPath, left: window.scrollX, top: window.scrollY }
  }
  if (to.name === 'recipe-details') {
    to.meta.returnToCatalog = catalogPosition?.path ?? '/recipes'
  }
})
