<script setup>
import { onMounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'

// 1) Pembaruan: service worker baru tersedia -> tawarkan muat ulang
const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW()

// 2) Pemasangan: tangkap event beforeinstallprompt (Chrome/Edge/Android)
const promptPasang = ref(null)
onMounted(() => {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    promptPasang.value = event
  })
  window.addEventListener('appinstalled', () => (promptPasang.value = null))
})

async function pasang() {
  promptPasang.value.prompt()
  await promptPasang.value.userChoice
  promptPasang.value = null
}

function tutup() {
  needRefresh.value = false
  offlineReady.value = false
}
</script>

<template>
  <div v-if="needRefresh || offlineReady" class="pwa-card" role="alert">
    <p v-if="needRefresh">Versi baru SIPINLAB tersedia.</p>
    <p v-else>Aplikasi siap dipakai saat luring.</p>
    <div class="row">
      <BaseButton v-if="needRefresh" size="sm" @click="updateServiceWorker()">
        Muat ulang
      </BaseButton>
      <BaseButton size="sm" variant="secondary" @click="tutup">Tutup</BaseButton>
    </div>
  </div>

  <button v-if="promptPasang" class="install-btn" @click="pasang">
    <AppIcon name="download" :size="18" /> Pasang aplikasi
  </button>
</template>

<style scoped>
.pwa-card {
  position: fixed;
  left: var(--space-5);
  bottom: var(--space-5);
  z-index: 50;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 24px rgb(15 23 42 / 15%);
  padding: var(--space-4);
  max-width: 320px;
}
.pwa-card p {
  margin: 0 0 var(--space-3);
  font-weight: 600;
}
.row {
  display: flex;
  gap: var(--space-2);
}
.install-btn {
  position: fixed;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: 35;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border: 0;
  border-radius: 999px;
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgb(14 124 102 / 35%);
}
</style>
