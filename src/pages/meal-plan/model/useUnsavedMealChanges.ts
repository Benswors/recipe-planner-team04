import { onBeforeUnmount, onMounted, ref, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute } from 'vue-router'

export function useUnsavedMealChanges(options: {
  dirty: MaybeRefOrGetter<boolean>
  pending: MaybeRefOrGetter<boolean>
  discard: () => void
}) {
  const route = useRoute()
  const confirmOpen = ref(false)
  let decision: Promise<boolean> | undefined
  let resolveDecision: ((discard: boolean) => void) | undefined

  function finish(discard: boolean) {
    confirmOpen.value = false
    if (discard) options.discard()
    resolveDecision?.(discard)
    resolveDecision = undefined
    decision = undefined
  }

  async function canLeave() {
    if (route.meta.warnOnUnsavedChanges !== true) return true
    if (toValue(options.pending)) return false
    if (!toValue(options.dirty)) return true
    if (!decision) {
      confirmOpen.value = true
      decision = new Promise<boolean>((resolve) => { resolveDecision = resolve })
    }
    return decision
  }

  function beforeUnload(event: BeforeUnloadEvent) {
    if (
      route.meta.warnOnUnsavedChanges === true &&
      (toValue(options.dirty) || toValue(options.pending))
    ) {
      event.preventDefault()
      event.returnValue = ''
    }
  }

  onBeforeRouteLeave(canLeave)
  onBeforeRouteUpdate(canLeave)
  onMounted(() => window.addEventListener('beforeunload', beforeUnload))
  onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', beforeUnload)
    resolveDecision?.(false)
  })

  return {
    canLeave,
    confirmOpen,
    keepEditing: () => finish(false),
    discardChanges: () => finish(true),
  }
}
