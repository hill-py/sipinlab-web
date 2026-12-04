<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import {
  createKategori,
  deleteKategori,
  getKategori,
  updateKategori,
} from '@/services/kategoriService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const auth = useAuthStore()
const toast = useToastStore()

const daftar = ref([])
const loading = ref(true)
const galat = ref('')

const form = reactive({ id: null, nama: '', deskripsi: '' })
const errors = ref({})
const menyimpan = ref(false)

const targetHapus = ref(null)
const menghapus = ref(false)

async function muat() {
  loading.value = true
  try {
    daftar.value = await getKategori()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihUntukDiubah(k) {
  Object.assign(form, { id: k.id, nama: k.nama, deskripsi: k.deskripsi ?? '' })
  errors.value = {}
}

function batal() {
  Object.assign(form, { id: null, nama: '', deskripsi: '' })
  errors.value = {}
}

async function simpan() {
  menyimpan.value = true
  errors.value = {}
  try {
    const payload = { nama: form.nama, deskripsi: form.deskripsi }
    const hasil = form.id ? await updateKategori(form.id, payload) : await createKategori(payload)
    toast.success(hasil.message)
    batal()
    muat()
  } catch (error) {
    errors.value = galatValidasi(error)
    if (!Object.keys(errors.value).length) toast.error(pesanGalat(error))
  } finally {
    menyimpan.value = false
  }
}

async function konfirmasiHapus() {
  if (!targetHapus.value) return
  menghapus.value = true
  try {
    const hasil = await deleteKategori(targetHapus.value.id)
    toast.success(hasil.message)
    targetHapus.value = null
    muat()
  } catch (error) {
    toast.error(pesanGalat(error))
    targetHapus.value = null
  } finally {
    menghapus.value = false
  }
}

onMounted(muat)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Kategori</h1>
        <p>Kelompokkan alat agar mudah dicari.</p>
      </div>
    </div>

    <div class="layout-kategori">
      <form class="card" @submit.prevent="simpan">
        <h3 class="card-title">{{ form.id ? 'Ubah kategori' : 'Tambah kategori' }}</h3>
        <div class="stack">
          <BaseInput v-model="form.nama" label="Nama kategori" :error="errors.nama" required />
          <BaseInput
            v-model="form.deskripsi"
            label="Deskripsi"
            type="textarea"
            :error="errors.deskripsi"
          />
        </div>
        <div class="form-actions">
          <BaseButton v-if="form.id" variant="secondary" @click="batal">Batal</BaseButton>
          <BaseButton type="submit" :loading="menyimpan">Simpan</BaseButton>
        </div>
      </form>

      <section class="card">
        <AlertMessage :message="galat" />
        <p v-if="loading" class="text-muted">Memuat data...</p>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Deskripsi</th>
                <th class="text-right">Jenis alat</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="k in daftar" :key="k.id">
                <td>
                  <strong>{{ k.nama }}</strong>
                </td>
                <td class="text-muted">{{ k.deskripsi }}</td>
                <td class="text-right">{{ k.jumlah_alat }}</td>
                <td>
                  <div class="actions">
                    <BaseButton variant="secondary" size="sm" @click="pilihUntukDiubah(k)">
                      <AppIcon name="edit" size="16" /> Ubah
                    </BaseButton>
                    <BaseButton
                      v-if="auth.isAdmin"
                      variant="danger"
                      size="sm"
                      @click="targetHapus = k"
                    >
                      <AppIcon name="trash" size="16" />
                    </BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <ConfirmDialog
      :open="Boolean(targetHapus)"
      title="Hapus Kategori"
      :message="`Yakin ingin menghapus kategori '${targetHapus?.nama}'?`"
      :loading="menghapus"
      @confirm="konfirmasiHapus"
      @cancel="targetHapus = null"
    />
  </div>
</template>

<style scoped>
.layout-kategori {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: var(--space-4);
  align-items: start;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
@media (max-width: 960px) {
  .layout-kategori {
    grid-template-columns: 1fr;
  }
}
</style>
