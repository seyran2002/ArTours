<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from '#imports'
import BaseIcon from '~/components/ui/BaseIcon.vue'
import TourCard from '~/components/ui/TourCard.vue'
import { useLocationService } from '~/services/location.service'
import type { Tour } from '~/types/tour'

const props = defineProps<{
  locationId: string
}>()

const { t } = useI18n()
const locationService = useLocationService()

const tours = ref<Tour[]>([])
const loading = ref(true)

// ─── Carousel Controls & State (mirrors CommentsSection.vue) ─────────────────
const carouselRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const activeIndex = ref(0)
const isCarouselHovered = ref(false)

function updateScrollState() {
  const el = carouselRef.value
  if (!el) return

  const maxScrollLeft = el.scrollWidth - el.clientWidth
  canScrollLeft.value = el.scrollLeft > 10
  canScrollRight.value = el.scrollLeft < maxScrollLeft - 10

  const card = el.firstElementChild as HTMLElement | null
  const cardWidth = card ? card.clientWidth + 24 : el.clientWidth
  const currentIndex = Math.round(el.scrollLeft / cardWidth)
  activeIndex.value = Math.max(0, Math.min(currentIndex, Math.max(0, tours.value.length - 1)))
}

function scrollPrev() {
  const el = carouselRef.value
  if (!el) return
  const scrollAmount = el.clientWidth * 0.85
  el.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
}

function scrollNext() {
  const el = carouselRef.value
  if (!el) return
  const scrollAmount = el.clientWidth * 0.85
  el.scrollBy({ left: scrollAmount, behavior: 'smooth' })
}

function scrollToSlide(index: number) {
  const el = carouselRef.value
  if (!el || !el.children[index]) return
  const targetCard = el.children[index] as HTMLElement
  el.scrollTo({ left: targetCard.offsetLeft - el.offsetLeft, behavior: 'smooth' })
}

// ─── Autoplay ─────────────────────────────────────────────────────────────────
const AUTOPLAY_INTERVAL = 4500
let autoplayTimer: ReturnType<typeof setInterval> | null = null

function getAutoplayStep() {
  const el = carouselRef.value
  if (!el) return 0
  const card = el.firstElementChild as HTMLElement | null
  if (!card) return el.clientWidth
  const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0
  return card.clientWidth + gap
}

function advanceAutoplay() {
  const el = carouselRef.value
  if (!el) return

  const maxScrollLeft = el.scrollWidth - el.clientWidth
  if (maxScrollLeft <= 10) return

  if (el.scrollLeft >= maxScrollLeft - 10) {
    el.scrollTo({ left: 0, behavior: 'smooth' })
    return
  }

  el.scrollBy({ left: getAutoplayStep(), behavior: 'smooth' })
}

function stopAutoplay() {
  if (autoplayTimer !== null) {
    clearInterval(autoplayTimer)
    autoplayTimer = null
  }
}

function startAutoplay() {
  stopAutoplay()
  if (!import.meta.client || isCarouselHovered.value) return
  if (tours.value.length <= 1) return

  const el = carouselRef.value
  if (!el || el.scrollWidth <= el.clientWidth + 10) return

  autoplayTimer = setInterval(advanceAutoplay, AUTOPLAY_INTERVAL)
}

function pauseAutoplayOnHover() {
  isCarouselHovered.value = true
  stopAutoplay()
}

function resumeAutoplayAfterHover() {
  isCarouselHovered.value = false
  startAutoplay()
}

function handleResize() {
  updateScrollState()
  startAutoplay()
}

async function fetchTours() {
  if (!props.locationId) return
  loading.value = true
  try {
    const result = await locationService.getLocationTours(props.locationId)
    tours.value = Array.isArray(result) ? result : []
  } catch {
    // Hide section on API errors to avoid breaking the location details page.
    tours.value = []
  } finally {
    loading.value = false
    await nextTick()
    updateScrollState()
    startAutoplay()
  }
}

watch(() => props.locationId, () => {
  stopAutoplay()
  fetchTours()
})

onMounted(async () => {
  await fetchTours()
  if (import.meta.client) {
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  stopAutoplay()
  if (import.meta.client) {
    window.removeEventListener('resize', handleResize)
  }
})
</script>

<template>
  <section
    v-if="loading || tours.length > 0"
    class="pt-2 sm:pt-4"
  >
    <div>
      <!-- Section Header -->
      <div class="mb-4 sm:mb-5 flex items-end justify-between gap-4">
        <div class="max-w-2xl space-y-1">
          <h2 class="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight font-serif leading-snug">
            {{ t('locations.relatedToursTitle1') }}
            <span class="text-primary">{{ t('locations.relatedToursTitle2') }}</span>
          </h2>

          <p class="text-sm text-zinc-500 leading-relaxed">
            {{ t('locations.relatedToursDescription') }}
          </p>
        </div>

        <div v-if="!loading && tours.length > 1" class="hidden sm:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            :disabled="!canScrollLeft"
            class="w-9 h-9 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-primary hover:text-primary hover:bg-zinc-50 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 transition-all duration-200 flex items-center justify-center shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20"
            :aria-label="t('locations.relatedToursPrev')"
            @click="scrollPrev"
          >
            <BaseIcon name="chevron-left" size="sm" />
          </button>
          <button
            type="button"
            :disabled="!canScrollRight"
            class="w-9 h-9 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-primary hover:text-primary hover:bg-zinc-50 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 transition-all duration-200 flex items-center justify-center shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20"
            :aria-label="t('locations.relatedToursNext')"
            @click="scrollNext"
          >
            <BaseIcon name="chevron-right" size="sm" />
          </button>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-2">
        <div
          v-for="i in 3"
          :key="i"
          class="bg-white rounded-3xl overflow-hidden border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between h-full relative animate-pulse"
        >
          <div class="aspect-[16/10] sm:aspect-[16/9] md:aspect-[16/10] lg:aspect-[4/3] w-full bg-zinc-200" />
          <div class="p-5 sm:p-6 space-y-4">
            <div class="w-3/4 h-6 bg-zinc-200 rounded" />
            <div class="space-y-2">
              <div class="w-full h-3 bg-zinc-200 rounded" />
              <div class="w-5/6 h-3 bg-zinc-200 rounded" />
            </div>
            <div class="pt-4 border-t border-zinc-100 flex items-center justify-between gap-4 mt-5">
              <div class="w-20 h-8 bg-zinc-200 rounded" />
              <div class="w-24 h-9 bg-zinc-200 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <!-- Carousel -->
      <div
        v-else
        class="relative"
        @mouseenter="pauseAutoplayOnHover"
        @mouseleave="resumeAutoplayAfterHover"
      >

        <div
          ref="carouselRef"
          class="flex gap-5 sm:gap-6 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-mandatory py-3 px-1"
          style="scrollbar-width: none; -ms-overflow-style: none;"
          @scroll="updateScrollState"
        >
          <div
            v-for="tour in tours"
            :key="tour.id || `${tour.slug}-${tour.enTitle}`"
            class="w-[88vw] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start flex flex-col"
          >
            <TourCard :tour="tour" />
          </div>
        </div>

        <div v-if="tours.length > 1" class="flex sm:hidden items-center justify-center gap-1.5 mt-5">
          <button
            v-for="(tour, idx) in tours"
            :key="tour.id || idx"
            type="button"
            :class="[
              'h-2 rounded-full transition-all duration-300',
              activeIndex === idx ? 'w-6 bg-primary' : 'w-2 bg-zinc-300'
            ]"
            :aria-label="`Slide ${idx + 1}`"
            @click="scrollToSlide(idx)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
