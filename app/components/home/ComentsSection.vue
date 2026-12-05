<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import BaseIcon from '~/components/ui/BaseIcon.vue'
import CommentCard from '~/components/home/CommentCard.vue'
import CommentImageLightbox from '~/components/home/CommentImageLightbox.vue'
import { useActiveComments } from '~/composables/useActiveComments'

const { t } = useI18n()
const {
  comments,
  loading,
  error,
  fetchComments,
  averageRating,
} = useActiveComments()

// Create Comment Modal state
const isCommentModalOpen = ref(false)

// Expand to view all comments in grid mode
const isExpandedView = ref(false)

// Lightbox state for comment photos
const isLightboxOpen = ref(false)
const lightboxImages = ref<string[]>([])
const lightboxIndex = ref(0)

function openLightbox(images: string[], index: number) {
  lightboxImages.value = images
  lightboxIndex.value = index
  isLightboxOpen.value = true
}

// ─── Carousel Controls & State ────────────────────────────────────────────────
const carouselRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const activeIndex = ref(0)
const totalSlides = ref(1)

function updateScrollState() {
  const el = carouselRef.value
  if (!el) return

  const maxScrollLeft = el.scrollWidth - el.clientWidth
  canScrollLeft.value = el.scrollLeft > 10
  canScrollRight.value = el.scrollLeft < maxScrollLeft - 10

  // Calculate current page / slide index based on clientWidth
  const cardWidth = el.firstElementChild ? (el.firstElementChild as HTMLElement).clientWidth + 24 : el.clientWidth
  const currentIndex = Math.round(el.scrollLeft / cardWidth)
  activeIndex.value = Math.max(0, Math.min(currentIndex, comments.value.length - 1))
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
const isCarouselHovered = ref(false)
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
  if (!import.meta.client || isExpandedView.value || isCarouselHovered.value) return
  if (comments.value.length <= 1) return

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

function toggleExpandView() {
  isExpandedView.value = !isExpandedView.value
  if (isExpandedView.value) {
    stopAutoplay()
  } else {
    nextTick(() => {
      updateScrollState()
      startAutoplay()
    })
  }
}

// Lifecycle
onMounted(async () => {
  await fetchComments()
  nextTick(() => {
    updateScrollState()
    startAutoplay()
  })
  window.addEventListener('resize', updateScrollState)
})

onUnmounted(() => {
  stopAutoplay()
  if (import.meta.client) {
    window.removeEventListener('resize', updateScrollState)
  }
})
</script>

<template>
  <section class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative overflow-hidden py-12 sm:py-16">
    <!-- Ambient Backdrop Light (Soft warm gold glow for comments section) -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
      <div class="absolute top-[15%] right-[5%] w-[380px] h-[380px] bg-secondary/15 rounded-full blur-[130px]" />
      <div class="absolute bottom-[10%] left-[5%] w-[320px] h-[320px] bg-primary/10 rounded-full blur-[140px]" />
    </div>

    <!-- Section Header -->
    <div class="text-center max-w-2xl mx-auto space-y-4 mb-10 sm:mb-12">
      <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight font-serif leading-tight">
        {{ t('home.comments.titlePart1') }} <span class="text-primary">{{ t('home.comments.titlePart2') }}</span>
      </h2>
      
      <p class="text-sm sm:text-base text-zinc-500 leading-relaxed max-w-xl mx-auto">
        {{ t('home.comments.description') }}
      </p>

      <!-- Overall Social Proof Stats when comments loaded -->
      <div 
        v-if="!loading && comments.length > 0" 
        class="inline-flex items-center gap-4 px-4 py-2 rounded-full bg-zinc-50 border border-zinc-200/60 shadow-xs text-xs font-semibold text-zinc-700"
      >
        <div class="flex items-center gap-1 text-secondary">
          <svg 
            v-for="s in 5" 
            :key="s" 
            class="w-3.5 h-3.5 fill-secondary text-secondary" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        </div>
        <span class="font-bold text-zinc-900">{{ averageRating }} / 5.0</span>
        <span class="text-zinc-300">|</span>
        <span class="text-zinc-600 font-medium">
          {{ comments.length }} {{ t('home.comments.modal.subtitle') }}
        </span>
      </div>
    </div>

    <!-- ─── 1. LOADING SKELETON STATE ─────────────────────────────────────────── -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
      <div 
        v-for="i in 3" 
        :key="i"
        class="p-6 sm:p-7 rounded-[28px] bg-white border border-zinc-200/60 shadow-xs flex flex-col justify-between h-[280px] animate-pulse"
      >
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex gap-1">
              <div v-for="star in 5" :key="star" class="w-4 h-4 bg-zinc-200 rounded-sm" />
            </div>
            <div class="w-6 h-6 bg-zinc-100 rounded-full" />
          </div>
          <div class="space-y-2.5">
            <div class="h-3.5 bg-zinc-200 rounded-full w-full" />
            <div class="h-3.5 bg-zinc-200 rounded-full w-5/6" />
            <div class="h-3.5 bg-zinc-200 rounded-full w-4/6" />
          </div>
        </div>
        <div class="pt-5 border-t border-zinc-100 flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-zinc-200 shrink-0" />
          <div class="space-y-1.5 w-full">
            <div class="h-3 bg-zinc-200 rounded-full w-1/2" />
            <div class="h-2.5 bg-zinc-100 rounded-full w-1/3" />
          </div>
        </div>
      </div>
    </div>

    <!-- ─── 2. ERROR STATE ─────────────────────────────────────────────────────── -->
    <div 
      v-else-if="error" 
      class="max-w-xl mx-auto my-6 p-6 rounded-3xl bg-rose-50/70 border border-rose-200/80 text-center space-y-4 shadow-sm"
    >
      <div class="w-12 h-12 mx-auto rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
        <BaseIcon name="alert-triangle" size="md" />
      </div>
      <div>
        <h3 class="text-base font-bold text-zinc-900">
          {{ t('home.comments.error') }}
        </h3>
        <p class="text-xs text-zinc-500 mt-1">
          {{ error }}
        </p>
      </div>
      <button
        type="button"
        @click="fetchComments"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary/90 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <BaseIcon name="plus" size="xs" custom-class="rotate-45" />
        {{ t('home.comments.retry') }}
      </button>
    </div>

    <!-- ─── 3. EMPTY STATE ─────────────────────────────────────────────────────── -->
    <div 
      v-else-if="comments.length === 0" 
      class="max-w-xl mx-auto my-8 p-8 rounded-[32px] bg-white border border-zinc-200/80 text-center space-y-5 shadow-sm"
    >
      <div class="w-16 h-16 mx-auto rounded-full bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-500">
        <BaseIcon name="comment" size="lg" />
      </div>
      <div class="space-y-2">
        <h3 class="text-xl font-bold text-zinc-900">
          {{ t('home.comments.emptyTitle') }}
        </h3>
        <p class="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
          {{ t('home.comments.emptyDesc') }}
        </p>
      </div>
      <div>
        <button
          type="button"
          @click="isCommentModalOpen = true"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-gradient-primary text-white text-sm font-semibold shadow-brand shadow-md hover:shadow-primary/25 hover:scale-[1.03] active:scale-95 transition-all duration-200"
        >
          <BaseIcon name="edit" size="xs" />
          {{ t('home.comments.modal.openButton') }}
        </button>
      </div>
    </div>

    <!-- ─── 4. TESTIMONIALS DISPLAY (CAROUSEL / EXPANDED GRID) ────────────────── -->
    <div v-else class="space-y-8">
      <!-- Carousel Mode -->
      <div
        v-show="!isExpandedView"
        class="relative"
        @mouseenter="pauseAutoplayOnHover"
        @mouseleave="resumeAutoplayAfterHover"
      >
        <!-- Floating Navigation Controls for Large Screens -->
        <div class="hidden sm:flex items-center justify-end gap-2.5 mb-4 px-2">
          <button
            type="button"
            @click="scrollPrev"
            :disabled="!canScrollLeft"
            class="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-primary hover:text-primary hover:bg-zinc-50 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 transition-all duration-200 flex items-center justify-center shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20"
            :aria-label="t('home.comments.previous')"
          >
            <BaseIcon name="chevron-left" size="sm" />
          </button>
          <button
            type="button"
            @click="scrollNext"
            :disabled="!canScrollRight"
            class="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-primary hover:text-primary hover:bg-zinc-50 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 transition-all duration-200 flex items-center justify-center shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20"
            :aria-label="t('home.comments.next')"
          >
            <BaseIcon name="chevron-right" size="sm" />
          </button>
        </div>

        <!-- Carousel Track with CSS Scroll Snap -->
        <div
          ref="carouselRef"
          @scroll="updateScrollState"
          class="flex gap-5 sm:gap-6 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-mandatory py-3 px-1"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="w-[88vw] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start flex flex-col"
          >
            <CommentCard 
              :comment="comment" 
              @preview-images="openLightbox"
            />
          </div>
        </div>

        <!-- Carousel Pagination Dots (Mobile & Tablet) -->
        <div v-if="comments.length > 1" class="flex sm:hidden items-center justify-center gap-1.5 mt-5">
          <button
            v-for="(c, idx) in comments"
            :key="c.id"
            type="button"
            @click="scrollToSlide(idx)"
            :class="[
              'h-2 rounded-full transition-all duration-300',
              activeIndex === idx ? 'w-6 bg-primary' : 'w-2 bg-zinc-300'
            ]"
            :aria-label="`Slide ${idx + 1}`"
          />
        </div>
      </div>

      <!-- Expanded Grid View Mode (Directly on Home Page) -->
      <Transition
        enter-active-class="transition duration-400 ease-out"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-4"
      >
        <div 
          v-if="isExpandedView" 
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-2"
        >
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="flex flex-col"
          >
            <CommentCard 
              :comment="comment" 
              @preview-images="openLightbox"
            />
          </div>
        </div>
      </Transition>

      <!-- Action Row: "View All Comments" toggle -->
      <div v-if="comments.length > 3" class="flex justify-center">
        <button
          type="button"
          @click="toggleExpandView"
          class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-900 font-semibold text-xs sm:text-sm shadow-xs transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <span>
            {{ isExpandedView ? t('home.comments.collapse') : t('home.comments.viewAll', { count: comments.length }) }}
          </span>
          <BaseIcon 
            :name="isExpandedView ? 'chevron-up' : 'chevron-down'" 
            size="xs" 
            custom-class="text-zinc-500"
          />
        </button>
      </div>
    </div>

    <!-- Share Your Experience CTA Button (Existing functionality preserved) -->
    <div class="flex justify-center mt-10 sm:mt-12">
      <button
        id="open-create-comment-modal"
        type="button"
        @click="isCommentModalOpen = true"
        class="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border-2 border-primary/30 bg-white text-primary font-semibold text-sm hover:bg-primary hover:text-white hover:border-primary hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] active:scale-[0.98] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2"
        :aria-label="t('home.comments.modal.openButton')"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="shrink-0 transition-transform duration-300 group-hover:scale-110"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {{ t('home.comments.modal.openButton') }}
      </button>
    </div>

    <!-- Image Lightbox Modal -->
    <CommentImageLightbox
      v-model="isLightboxOpen"
      :images="lightboxImages"
      :initial-index="lightboxIndex"
    />

    <!-- Create Comment Modal (Existing modal preserved and functional) -->
    <LazyHomeCreateCommentModal v-model="isCommentModalOpen" />
  </section>
</template>

<style scoped>
/* Hide standard scrollbars while keeping smooth touch and drag scrolling */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
