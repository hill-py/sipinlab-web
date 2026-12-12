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
  tanggal_pinjam: tanggalInput(0),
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
    .filter((a) => a.jumlah_tersedia > 0 && a.kondisi !== 'rusak_berat')
    .map((a) => ({
      value: a.id,
      label: `${a.kode} - ${a.nama} (Tersedia: ${a.jumlah_tersedia} unit)`,
    })),
)

const alatTerpilih = computed(() =>
  daftarAlat.value.find((a) => Number(a.id) === Number(form.alat_id)),
)

const infoStok = computed(() => {
  if (!alatTerpilih.value) return ''
  return `Stok tersedia saat ini: ${alatTerpilih.value.jumlah_tersedia} dari ${alatTerpilih.value.jumlah_total} unit.`
})

function validasiKlien() {
  const e = {}
  if (!form.alat_id) e.alat_id = 'Alat wajib dipilih.'
  if (!form.nama_peminjam.trim()) e.nama_peminjam = 'Nama peminjam wajib diisi.'
  if (!form.nim.trim()) e.nim = 'NIM peminjam wajib diisi.'
  if (!(Number(form.jumlah) >= 1)) e.jumlah = 'Jumlah minimal 1 unit.'
  if (alatTerpilih.value && Number(form.jumlah) > alatTerpilih.value.jumlah_tersedia) {
    e.jumlah = `Jumlah melebihi stok tersedia (${alatTerpilih.value.jumlah_tersedia} unit).`
  }
  if (!form.tanggal_pinjam) e.tanggal_pinjam = 'Tanggal pinjam wajib diisi.'
  if (!form.tanggal_kembali_rencana) {
    e.tanggal_kembali_rencana = 'Tanggal rencana kembali wajib diisi.'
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
    toast.success(hasil.message || 'Peminjaman berhasil dicatat.')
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
    const hasil = await getAlat({ per_page: 100 })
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
        <p>Isi data peminjam dan alat yang akan dipinjam.</p>
      </div>
    </div>

    <form class="card form-card" novalidate @submit.prevent="simpan">
      <AlertMessage :message="galat" />
      <div class="form-grid">
        <BaseSelect
          v-model="form.alat_id"
          class="full"
          label="Alat yang dipinjam"
          placeholder="Pilih alat laboratorium yang tersedia"
          :options="opsiAlat"
          :error="errors.alat_id"
          required
        />
        <BaseInput
          v-model="form.nama_peminjam"
          label="Nama peminjam"
          placeholder="Budi Santoso"
          :error="errors.nama_peminjam"
          required
        />
        <BaseInput
          v-model="form.nim"
          label="NIM"
          placeholder="V3425001"
          :error="errors.nim"
          required
        />
        <BaseInput
          v-model="form.jumlah"
          label="Jumlah unit"
          type="number"
          :error="errors.jumlah"
          :hint="infoStok"
          required
        />
        <BaseInput
          v-model="form.tanggal_pinjam"
          label="Tanggal pinjam"
          type="date"
          :error="errors.tanggal_pinjam"
          required
        />
        <BaseInput
          v-model="form.tanggal_kembali_rencana"
          label="Rencana tanggal kembali"
          type="date"
          :error="errors.tanggal_kembali_rencana"
          required
        />
        <BaseInput
          v-model="form.catatan"
          class="full"
          label="Catatan"
          type="textarea"
          placeholder="Keperluan praktikum / catatan tambahan (opsional)"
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
</style>
