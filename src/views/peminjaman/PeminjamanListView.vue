<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { getPeminjaman, kembalikanPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()

const daftar = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0 })
const loading = ref(false)
const galat = ref('')

const targetKembali = ref(null)
const memproses = ref(false)

const opsiStatus = [
  { value: 'dipinjam', label: 'Sedang dipinjam' },
  { value: 'dikembalikan', label: 'Sudah dikembalikan' },
  { value: 'terlambat', label: 'Terlambat' },
]

const filter = reactive({
  search: route.query.search || '',
  status: route.query.status || '',
  page: Number(route.query.page) || 1,
})

// Hitung selisih hari antara tanggal referensi (hari ini atau tgl kembali) dan tanggal_kembali_rencana
function hitungTerlambatHari(p) {
  if (!p.tanggal_kembali_rencana) return 0
  const rencana = new Date(p.tanggal_kembali_rencana.slice(0, 10) + 'T00:00:00')
  const pembandingStr =
    p.status === 'dikembalikan' && p.tanggal_kembali
      ? p.tanggal_kembali.slice(0, 10)
      : new Date().toISOString().slice(0, 10)
  const pembanding = new Date(pembandingStr + 'T00:00:00')
  const selisih = Math.floor((pembanding - rencana) / (1000 * 60 * 60 * 24))
  return selisih > 0 ? selisih : 0
}

function unduhCsv() {
  if (!daftar.value.length) {
    toast.error('Tidak ada data peminjaman untuk diunduh.')
    return
  }
  const header = [
    'Kode',
    'Nama Peminjam',
    'NIM',
    'Kode Alat',
    'Nama Alat',
    'Jumlah',
    'Tanggal Pinjam',
    'Rencana Kembali',
    'Tanggal Kembali',
    'Terlambat (hari)',
    'Status',
  ]
  const baris = daftar.value.map((p) => [
    p.kode,
    p.nama_peminjam,
    p.nim,
    p.alat?.kode || '',
    p.alat?.nama || '',
    p.jumlah,
    p.tanggal_pinjam?.slice(0, 10) || '',
    p.tanggal_kembali_rencana?.slice(0, 10) || '',
    p.tanggal_kembali?.slice(0, 10) || '-',
    hitungTerlambatHari(p),
    p.terlambat ? 'terlambat' : p.status,
  ])

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const isiCsv = [header, ...baris].map((row) => row.map(escapeCsv).join(',')).join('\n')

  const blob = new Blob(['\uFEFF' + isiCsv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const labelTab = filter.status || 'semua'
  link.href = url
  link.download = `peminjaman-${labelTab}.csv`
  link.click()
  URL.revokeObjectURL(url)
  toast.success(`Berhasil mengunduh peminjaman-${labelTab}.csv`)
}

function sinkronUrl() {
  const query = {}
  if (filter.search) query.search = filter.search
  if (filter.status) query.status = filter.status
  if (filter.page > 1) query.page = String(filter.page)
  router.replace({ query })
}

async function muatPeminjaman() {
  loading.value = true
  galat.value = ''
  sinkronUrl()
  try {
    const hasil = await getPeminjaman({ ...filter, per_page: 8 })
    daftar.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

async function konfirmasiKembali() {
  if (!targetKembali.value) return
  memproses.value = true
  try {
    const hasil = await kembalikanPeminjaman(targetKembali.value.id)
    toast.success(hasil.message || 'Pengembalian berhasil dicatat.')
    targetKembali.value = null
    muatPeminjaman()
  } catch (error) {
    toast.error(pesanGalat(error))
    targetKembali.value = null
  } finally {
    memproses.value = false
  }
}

let penunda
watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      muatPeminjaman()
    }, 400)
  },
)

watch(
  () => filter.status,
  () => {
    filter.page = 1
    muatPeminjaman()
  },
)

function gantiHalaman(halaman) {
  filter.page = halaman
  muatPeminjaman()
}

onMounted(muatPeminjaman)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat transaksi peminjaman dan pengembalian alat laboratorium.</p>
      </div>
      <div class="actions">
        <BaseButton variant="secondary" @click="unduhCsv"> Unduh CSV </BaseButton>
        <BaseButton @click="router.push('/peminjaman/tambah')">
          <AppIcon name="plus" size="18" /> Catat Peminjaman
        </BaseButton>
      </div>
    </div>

    <section class="card">
      <div class="toolbar">
        <BaseInput v-model="filter.search" placeholder="Cari kode, peminjam, NIM, atau alat..." />
        <BaseSelect v-model="filter.status" :options="opsiStatus" placeholder="Semua status" />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Peminjam</th>
              <th>Alat</th>
              <th class="text-right">Jumlah</th>
              <th>Tgl Pinjam</th>
              <th>Rencana Kembali</th>
              <th class="text-right">Terlambat (hari)</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ memuat: loading }">
            <tr v-for="p in daftar" :key="p.id">
              <td>
                <code>{{ p.kode }}</code>
              </td>
              <td>
                <strong>{{ p.nama_peminjam }}</strong>
                <div class="text-muted">{{ p.nim }}</div>
              </td>
              <td>
                <strong>{{ p.alat?.nama }}</strong>
                <div class="text-muted">{{ p.alat?.kode }}</div>
              </td>
              <td class="text-right">{{ p.jumlah }} unit</td>
              <td>{{ formatTanggal(p.tanggal_pinjam) }}</td>
              <td>
                {{ formatTanggal(p.tanggal_kembali_rencana) }}
                <div v-if="p.tanggal_kembali" class="text-muted">
                  Kembali: {{ formatTanggal(p.tanggal_kembali) }}
                </div>
              </td>
              <td class="text-right">
                <strong v-if="hitungTerlambatHari(p) > 0" class="terlambat-angka">
                  {{ hitungTerlambatHari(p) }} hari
                </strong>
                <span v-else class="text-muted">0 hari</span>
              </td>
              <td>
                <StatusBadge :value="p.terlambat ? 'terlambat' : p.status" />
              </td>
              <td>
                <div class="actions">
                  <BaseButton
                    variant="secondary"
                    size="sm"
                    @click="router.push(`/peminjaman/${p.id}/cetak`)"
                  >
                    Cetak bukti
                  </BaseButton>
                  <BaseButton
                    v-if="p.status === 'dipinjam'"
                    variant="secondary"
                    size="sm"
                    @click="targetKembali = p"
                  >
                    <AppIcon name="undo" size="16" /> Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-if="!loading && !galat && daftar.length === 0"
        message="Belum ada data peminjaman yang sesuai."
      />
      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>

    <ConfirmDialog
      :open="Boolean(targetKembali)"
      title="Konfirmasi Pengembalian"
      :message="`Tandai peminjaman '${targetKembali?.alat?.nama}' oleh ${targetKembali?.nama_peminjam} (${targetKembali?.jumlah} unit) sudah dikembalikan?`"
      confirm-text="Ya, Kembalikan"
      :loading="memproses"
      @confirm="konfirmasiKembali"
      @cancel="targetKembali = null"
    />
  </div>
</template>

<style scoped>
.memuat {
  opacity: 0.5;
}
.terlambat-angka {
  color: var(--color-danger);
}
code {
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
</style>
