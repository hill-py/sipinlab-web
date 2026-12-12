<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { getAlat } from '@/services/alatService'
import { createPeminjaman } from '@/services/peminjamanService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { tanggalInput } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const daftarAlat = ref([])
const form = reactive({
  alat_id: '',
  nama_peminjam: '',
  nim: '',
  jumlah: 1,
  tanggal_pinjam: tanggalInput(),
  tanggal_kembali_rencana: tanggalInput(3),
  catatan: '',
})
const awalJson = ref(JSON.stringify(form))
const sudahDisimpan = ref(false)
const errors = ref({})
const galat = ref('')
const menyimpan = ref(false)

const adaPerubahan = computed(() => !sudahDisimpan.value && JSON.stringify(form) !== awalJson.value)

onBeforeRouteLeave(() => {
  if (adaPerubahan.value) {
    return window.confirm('Data peminjaman belum disimpan. Yakin ingin keluar?')
  }
})

const opsiAlat = computed(() =>
  daftarAlat.value
    .filter((a) => a.kondisi !== 'rusak_berat')
    .map((a) => ({
      value: a.id,
      label: `${a.kode} - ${a.nama} (tersedia ${a.jumlah_tersedia})`,
    })),
)

const alatTerpilih = computed(() =>
  daftarAlat.value.find((a) => Number(a.id) === Number(form.alat_id)),
)

function validasiKlien() {
  const e = {}
  if (!form.alat_id) e.alat_id = 'Alat wajib dipilih.'
  if (!form.nama_peminjam.trim()) e.nama_peminjam = 'Nama peminjam wajib diisi.'
  if (!form.nim.trim()) e.nim = 'NIM wajib diisi.'
  if (!(Number(form.jumlah) >= 1)) e.jumlah = 'Jumlah minimal 1 unit.'
  if (alatTerpilih.value && Number(form.jumlah) > alatTerpilih.value.jumlah_tersedia) {
    e.jumlah = `Maksimal ${alatTerpilih.value.jumlah_tersedia} unit.`
  }
  if (!form.tanggal_pinjam) e.tanggal_pinjam = 'Tanggal pinjam wajib diisi.'
  if (!form.tanggal_kembali_rencana) {
    e.tanggal_kembali_rencana = 'Rencana kembali wajib diisi.'
  } else if (form.tanggal_kembali_rencana < form.tanggal_pinjam) {
    e.tanggal_kembali_rencana = 'Tanggal kembali tidak boleh sebelum tanggal pinjam.'
  }
  errors.value = e
  return Object.keys(e).length === 0
}

async function simpan() {
  galat.value = ''
  if (!validasiKlien()) return
  menyimpan.value = true
  try {
    const payload = {
      ...form,
      alat_id: Number(form.alat_id),
      jumlah: Number(form.jumlah),
    }
    const hasil = await createPeminjaman(payload)
    sudahDisimpan.value = true
    toast.success(`${hasil.message} Kode: ${hasil.data.kode}`)
    router.push({ name: 'peminjaman' })
  } catch (error) {
    errors.value = galatValidasi(error)
    if (!Object.keys(errors.value).length) galat.value = pesanGalat(error)
  } finally {
    menyimpan.value = false
  }
}

onMounted(async () => {
  try {
    const hasil = await getAlat({ tersedia: 1, per_page: 100 })
    daftarAlat.value = hasil.data
  } catch (error) {
    galat.value = pesanGalat(error)
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Catat Peminjaman</h1>
        <p>Stok alat akan berkurang otomatis setelah disimpan.</p>
      </div>
    </div>

    <form class="card form-card" novalidate @submit.prevent="simpan">
      <AlertMessage :message="galat" />
      <div class="form-grid">
        <BaseSelect
          v-model="form.alat_id"
          class="full"
          label="Alat"
          placeholder="Pilih alat yang dipinjam"
          :options="opsiAlat"
          :error="errors.alat_id"
          required
        />
        <div v-if="alatTerpilih" class="full stok-info">
          Lokasi: <strong>{{ alatTerpilih.lokasi }}</strong> · Unit tersedia:
          <strong>{{ alatTerpilih.jumlah_tersedia }}</strong> dari {{ alatTerpilih.jumlah_total }}
        </div>
        <BaseInput
          v-model="form.nama_peminjam"
          label="Nama peminjam"
          :error="errors.nama_peminjam"
          required
        />
        <BaseInput v-model="form.nim" label="NIM" :error="errors.nim" required />
        <BaseInput
          v-model="form.jumlah"
          label="Jumlah unit"
          type="number"
          :error="errors.jumlah"
          required
        />
        <div></div>
        <BaseInput
          v-model="form.tanggal_pinjam"
          label="Tanggal pinjam"
          type="date"
          :error="errors.tanggal_pinjam"
          required
        />
        <BaseInput
          v-model="form.tanggal_kembali_rencana"
          label="Rencana kembali"
          type="date"
          :error="errors.tanggal_kembali_rencana"
          required
        />
        <BaseInput
          v-model="form.catatan"
          class="full"
          label="Catatan"
          type="textarea"
          placeholder="Contoh: Praktikum Biologi Dasar kelompok 3"
          :error="errors.catatan"
        />
      </div>
      <div class="form-actions">
        <BaseButton variant="secondary" @click="router.back()">Batal</BaseButton>
        <BaseButton type="submit" :loading="menyimpan">Simpan Peminjaman</BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}
.stok-info {
  background: var(--color-primary-soft);
  color: var(--color-primary-hover);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}
</style>
