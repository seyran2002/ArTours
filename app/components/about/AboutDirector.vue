<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import { useLocalePath } from '#imports'

interface Image {
  src: string
  alt: string
  wrapperClass: string
}

const localePath = useLocalePath()

const isExpanded = ref(false)

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const sectionRef = ref<HTMLElement | null>(null)
const hasEntered = ref(false)

const revealSequence = ['leftTop', 'rightTop', 'leftMiddle', 'rightMiddle', 'leftBottom', 'rightBottom'] as const
type RevealKey = (typeof revealSequence)[number] | 'central'

const revealed = ref<Record<RevealKey, boolean>>({
  central: true,
  leftTop: false,
  rightTop: false,
  leftMiddle: false,
  rightMiddle: false,
  leftBottom: false,
  rightBottom: false,
})

let observer: IntersectionObserver | null = null
let timers: ReturnType<typeof setTimeout>[] = []

const startReveal = () => {
  if (hasEntered.value) return
  hasEntered.value = true

  // Show central portrait immediately as the first image.
  revealed.value.central = true

  revealSequence.forEach((key, index) => {
    const timer = setTimeout(() => {
      revealed.value[key] = true
    }, 250 + index * 220)
    timers.push(timer)
  })
}

const imageRevealClass = (key: RevealKey) => [
  'transition-all duration-700 ease-out',
  revealed.value[key]
    ? 'opacity-100 translate-y-0 scale-100'
    : 'opacity-0 translate-y-3 sm:translate-y-4 scale-[0.97] pointer-events-none',
]

onMounted(() => {
  if (!sectionRef.value) return

  if (typeof IntersectionObserver === 'undefined') {
    revealed.value.central = true
    revealSequence.forEach((key) => {
      revealed.value[key] = true
    })
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        startReveal()
        observer?.disconnect()
        observer = null
      }
    },
    { threshold: 0.2 }
  )

  observer.observe(sectionRef.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  timers.forEach(clearTimeout)
  timers = []
})

// Each image has its own src so URLs can be replaced individually later.
const leftImages: Image[] = [
  {
    src: 'v1796631127/photo_2026-12-07_08-09-06_rtk7sf',
    alt: 'ArTours travel moment in Armenia',
    wrapperClass: 'justify-self-end -rotate-[7deg] translate-x-1 sm:translate-x-2 lg:translate-x-3',
  },
  {
    src: 'v1796659998/IMG_20260130_123600_vncvle',
    alt: 'Armenian landscape experience with ArTours',
    wrapperClass: 'justify-self-end rotate-[4deg] translate-x-2 sm:translate-x-4 lg:translate-x-6 -translate-y-1 sm:-translate-y-2',
  },
  {
    src: 'v1796631107/photo_2026-12-07_08-09-09_xteyms',
    alt: 'Local culture tour moment in Armenia',
    wrapperClass: 'justify-self-end -rotate-[5deg] translate-x-1 sm:translate-x-2 lg:translate-x-3 translate-y-1 sm:translate-y-2',
  },
]

const rightImages: Image[] = [
  {
    src: 'v1796631163/photo_2026-12-07_08-08-57_jybmd3',
    alt: 'Scenic Armenia journey with ArTours',
    wrapperClass: 'justify-self-start rotate-[7deg] -translate-x-1 sm:-translate-x-2 lg:-translate-x-3',
  },
  {
    src: 'v1796659678/1_g1vg0b',
    alt: 'Guided tour experience in Armenia',
    wrapperClass: 'justify-self-start -rotate-[4deg] -translate-x-2 sm:-translate-x-4 lg:-translate-x-6 -translate-y-1 sm:-translate-y-2',
  },
  {
    src: 'v1796631147/photo_2026-12-07_08-09-02_i0avaz',
    alt: 'Memorable travel destination in Armenia',
    wrapperClass: 'justify-self-start rotate-[5deg] -translate-x-1 sm:-translate-x-2 lg:-translate-x-3 translate-y-1 sm:translate-y-2',
  },
]

const centralImage = {
  src: 'v1783832480/avatar_gppbxb',
  alt: 'Artur — Certified driver-guide & Director of ArTours',
}

const storyClampClass = computed(() =>
  isExpanded.value ? '' : 'max-h-[11rem] sm:max-h-[9.5rem] overflow-hidden'
)
</script>

<template>
  <section ref="sectionRef" class="relative overflow-hidden bg-white pt-10 sm:pt-14 lg:pt-16">
    <div class="pointer-events-none absolute inset-0">
      <div class="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-secondary/10 blur-3xl" />
      <div class="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
    </div>

    <div class="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      <!-- Main title (top of image groups, no gap below) -->
      <div class="mx-auto max-w-4xl text-center">
        <h2 class="mt-10 pb-2 sm:pb-4 text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl font-serif">
          {{ $t('about.director.title1') }}
          <span class="text-primary">{{ $t('about.director.title2') }}</span>
        </h2>
      </div>

      <!-- Wide centered photo composition -->
      <div class="mx-auto mt-0 max-w-[1180px]">
        <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-3 sm:gap-x-4 sm:gap-y-4 lg:gap-x-6 lg:gap-y-5">
          <!-- Left top -->
          <figure :class="['group relative w-full max-w-[210px] sm:max-w-[240px] lg:max-w-[270px]', leftImages[0]?.wrapperClass, ...imageRevealClass('leftTop')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="leftImages[0]?.src"
                :alt="leftImages[0]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="480"
                height="360"
                quality="60"
                format="webp"
                fit="cover"
                :modifiers="{ gravity: 'face' }"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 270px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <!-- Subtitle (centered between left/right image groups, below title) -->
          <div class="flex min-w-0 items-center justify-center self-center px-1 py-1 text-center sm:px-2 sm:py-2">
            <div class="w-full max-w-[340px]">
              <div class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-700 sm:text-xs">
                  <svg class="h-3.5 w-3.5 shrink-0 text-amber-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>5.0</span>
                  <span class="text-zinc-500">Google</span>
                </span>
                <p class="m-0 text-[13px] font-semibold leading-snug text-zinc-700 sm:text-base lg:text-lg">
                  {{ $t('about.director.subtitle') }}
                </p>
              </div>
            </div>
          </div>

          <!-- Right top -->
          <figure :class="['group relative w-full max-w-[210px] sm:max-w-[240px] lg:max-w-[270px]', rightImages[0]?.wrapperClass, ...imageRevealClass('rightTop')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="rightImages[0]?.src"
                :alt="rightImages[0]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="480"
                height="360"
                quality="60"
                format="webp"
                fit="cover"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 270px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <!-- Left middle -->
          <figure :class="['group relative w-full max-w-[220px] sm:max-w-[250px] lg:max-w-[290px]', leftImages[1]?.wrapperClass, ...imageRevealClass('leftMiddle')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="leftImages[1]?.src"
                :alt="leftImages[1]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="480"
                height="360"
                quality="60"
                format="webp"
                fit="cover"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 290px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <!-- Central portrait (directly below subtitle, larger) -->
          <div class="row-span-2 flex justify-center px-1 sm:px-2">
            <div :class="['group relative w-full max-w-[220px] sm:max-w-[290px] lg:max-w-[360px]', ...imageRevealClass('central')]">
              <!-- Decorative background frame -->
              <div class="absolute -inset-2 rounded-[28px] bg-gradient-to-tr from-secondary to-amber-300 opacity-20 blur-lg transition duration-500 group-hover:opacity-35" />
              <div class="absolute -inset-x-5 -bottom-5 top-4 rounded-[32px] bg-secondary/5 blur-2xl" />

              <NuxtImg
                provider="cloudinary"
                :src="centralImage.src"
                :alt="centralImage.alt"
                class="relative aspect-[4/5] w-full rounded-2xl border border-zinc-200/50 object-cover shadow-2xl transition duration-500 ease-out group-hover:scale-[1.02] group-hover:rotate-1"
                width="640"
                height="670"
                quality="60"
                format="webp"
                fit="cover"
                sizes="(max-width: 640px) 34vw, (max-width: 1024px) 30vw, 360px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <!-- Right middle -->
          <figure :class="['group relative w-full max-w-[220px] sm:max-w-[250px] lg:max-w-[290px]', rightImages[1]?.wrapperClass, ...imageRevealClass('rightMiddle')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="rightImages[1]?.src"
                :alt="rightImages[1]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="480"
                height="360"
                quality="60"
                format="webp"
                fit="cover"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 290px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <!-- Left bottom -->
          <figure :class="['group relative w-full max-w-[210px] sm:max-w-[240px] lg:max-w-[270px]', leftImages[2]?.wrapperClass, ...imageRevealClass('leftBottom')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="leftImages[2]?.src"
                :alt="leftImages[2]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="480"
                height="360"
                quality="60"
                format="webp"
                fit="cover"
                :modifiers="{ gravity: 'face' }"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 270px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <!-- Right bottom -->
          <figure :class="['group relative w-full max-w-[210px] sm:max-w-[240px] lg:max-w-[270px]', rightImages[2]?.wrapperClass, ...imageRevealClass('rightBottom')]">
            <div class="overflow-hidden rounded-2xl border border-white/80 bg-zinc-100 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 ring-zinc-200/60 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.14)]">
              <NuxtImg
                provider="cloudinary"
                :src="rightImages[2]?.src"
                :alt="rightImages[2]?.alt"
                class="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                width="400"
                height="300"
                quality="60"
                format="webp"
                fit="cover"
                sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 270px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>
        </div>
      </div>

      <!-- Text-style CTA below hero images/content -->
      <div class="mt-4 flex justify-center">
        <BaseButton
          :to="localePath('/tours')"
          variant="text"
          size="md"
          class="group gap-2 !p-0 text-sm font-semibold text-primary hover:text-teal-900 sm:text-base"
        >
          <span>{{ $t('about.explore.browseAllTours') }}</span>
          <svg class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clip-rule="evenodd" />
          </svg>
        </BaseButton>
      </div>

      <!-- Biography (visually connected, no separate bordered/background section) -->
      <div class="mx-auto mt-4 max-w-4xl">
        <div class="relative">
          <div
            :class="[
              'space-y-4 text-sm leading-relaxed text-zinc-600 transition-all duration-300 sm:text-base font-medium [&_p]:m-0',
              storyClampClass,
            ]"
            v-html="$t('about.director.story')"
          />
          <div
            v-if="!isExpanded"
            class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
          />
        </div>

        <div class="mt-4 flex justify-center">
          <button
            type="button"
            class="inline-flex items-center gap-2 text-sm font-semibold text-zinc-800 transition-colors duration-300 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2"
            :aria-expanded="isExpanded"
            @click="toggleExpanded"
          >
            <span>{{ isExpanded ? $t('home.comments.showLess') : $t('home.comments.readMore') }}</span>
            <svg
              class="h-4 w-4 transition-transform duration-300"
              :class="isExpanded ? 'rotate-180' : ''"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
