<script setup lang="ts">
import { useAsyncData } from '#imports'
import { computed } from 'vue'
import { useLocationService } from '~/services/location.service'

const { t } = useI18n()

const locationService = useLocationService()
const { data: countData } = useAsyncData<{ count: number }>(
  'locations-count',
  () => locationService.getLocationsCount(),
  { lazy: true }
)

const destinationCount = computed(() => {
  return countData.value?.count != null ? `${countData.value.count}+` : '150+'
})

const stats = computed(() => [
  { label: t('about.hero.happyTravelers'), value: '12,000+', desc: t('about.hero.happyDesc') },
  { label: t('about.hero.toursCompleted'), value: '350+', desc: t('about.hero.toursDesc') },
  { label: t('about.hero.locationsExplored'), value: destinationCount.value, desc: t('about.hero.locationsDesc') },
  { label: t('about.hero.yearsExperience'), value: `${new Date().getFullYear() - 2017}+`, desc: t('about.hero.yearsDesc') }
])
</script>

<template>
  <section class="relative overflow-hidden bg-white pt-8 md:pt-12">
    <div class="pointer-events-none absolute inset-0">
      <div class="absolute -left-20 top-0 h-56 w-56 rounded-full bg-secondary/10 blur-3xl" />
      <div class="absolute right-0 top-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
    </div>

    <div class="relative mx-auto max-w-[1440px] px-6 lg:px-8">
      <div class="grid items-start gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
        <!-- Intro content -->
        <div class="lg:col-span-6">

          <h1 class="text-3xl font-extrabold leading-[1.12] tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl font-sans">
            {{ $t('about.hero.title1') }}
            <span class="text-primary">
              {{ $t('about.hero.title2') }}
            </span>
          </h1>

          <p class="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base lg:text-lg">
            {{ $t('about.hero.description') }}
          </p>

          <div class="mt-6 flex items-center gap-4">
            <span class="h-0.5 w-14 bg-gradient-to-r from-secondary to-amber-300" aria-hidden="true" />
            <span class="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">ArTours</span>
          </div>
        </div>

        <!-- Stats -->
        <div class="lg:col-span-6">
          <div class="grid grid-cols-2 gap-4 sm:gap-5">
            <article
              v-for="stat in stats"
              :key="stat.label"
              class="group rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/30 hover:bg-white hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] sm:p-6"
            >
              <p class="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                {{ stat.value }}
              </p>
              <h2 class="mt-2 text-sm font-semibold leading-snug text-zinc-900 sm:text-base">
                {{ stat.label }}
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-zinc-500 sm:text-sm">
                {{ stat.desc }}
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
