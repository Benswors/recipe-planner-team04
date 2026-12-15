import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { addDays, dateKey, parseDateKey, startOfWeek } from '@/shared/lib'

const dayLabel = new Intl.DateTimeFormat('en', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
})
const shortDay = new Intl.DateTimeFormat('en', { weekday: 'short' })
const weekLabel = new Intl.DateTimeFormat('en', {
  month: 'short', day: 'numeric', year: 'numeric',
})

export function useMealPlanCalendar() {
  const route = useRoute()
  const router = useRouter()
  const today = dateKey(new Date())
  const selectedDay = computed(() => parseDateKey(route.query.date) ?? new Date())
  const selectedDate = computed(() => dateKey(selectedDay.value))
  const weekStart = computed(() => startOfWeek(selectedDay.value))
  const days = computed(() => Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(weekStart.value, offset)
    return {
      key: dateKey(date),
      weekday: shortDay.format(date),
      number: date.getDate(),
      label: dayLabel.format(date),
    }
  }))
  const heading = computed(() => dayLabel.format(selectedDay.value))
  const weekHeading = computed(() => (
    weekLabel.format(weekStart.value) + ' – ' + weekLabel.format(addDays(weekStart.value, 6))
  ))

  async function selectDate(value: string) {
    if (!parseDateKey(value)) return
    await router.push({ query: { ...route.query, date: value } })
  }

  function moveWeek(direction: -1 | 1) {
    void selectDate(dateKey(addDays(selectedDay.value, direction * 7)))
  }

  return { today, selectedDate, days, heading, weekHeading, selectDate, moveWeek }
}
