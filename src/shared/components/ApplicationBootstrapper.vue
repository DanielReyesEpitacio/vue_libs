<script setup lang="ts" generic="TConfig">
import { ref, onMounted } from 'vue'

type ApplicationBootstrapper = () => Promise<TConfig>

const props = defineProps<{
  boot: ApplicationBootstrapper
  initialConfig?: TConfig
}>()

defineSlots<{
  default(props: { config: TConfig }): any
  loading(): any
  error?(props: { error: unknown; retry: () => Promise<void> }): any
}>()

const loading = ref(true)
const error = ref<unknown | null>(null)
const config = ref<TConfig>()
const run = async () => {
  try {
    loading.value = true
    config.value = await props.boot()
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}

onMounted(run)
</script>
<template>
  <!-- Loading -->
  <slot v-if="loading" name="loading">
    <div>Cargando</div>
  </slot>
  <!-- Error -->
  <slot v-else-if="error !== null" name="error" :error="error" :retry="run">
    <div>Error</div>
  </slot>
  <!-- Success -->
  <slot v-else-if="config !== undefined" :config="config">
    <div>App</div>
  </slot>
</template>
