import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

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
    component: () => import('@/pages/meal-plan').then((page) => page.MealPlanPage),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found').then((page) => page.NotFoundPage),
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})
