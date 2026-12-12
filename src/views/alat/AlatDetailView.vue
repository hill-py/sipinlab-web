<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAlatById } from '@/services/alatService'
import { getPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import EmptyState from '@/components/base/EmptyState.vue'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()

const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const galat = ref('')

onMounted(async () => {
  try {
    alat.value = await getAlatById(props.id)
    const hasilPinjam = await getPeminjaman({ search: alat.value.nama, per_page: 50 })
    riwayat.value = (hasilPinjam.data ?? []).filter(
      (p) => Number(p.alat?.id) === Number(alat.value.id),
    )
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Detail Alat</h1>
        <p>Informasi lengkap inventaris dan riwayat peminjaman.</p>
      </div>
      <div class="actions">
        <BaseButton variant="secondary" @click="router.push('/alat')">
          <AppIcon name="undo" size="16" /> Kembali
        </BaseButton>
        <BaseButton v-if="alat" @click="router.push(`/alat/${alat.id}/ubah`)">
          <AppIcon name="edit" size="16" /> Ubah Alat
        </BaseButton>
      </div>
    </div>

    <AlertMessage :message="galat" />
    <p v-if="loading" class="text-muted">Memuat detail alat...</p>

    <template v-if="alat">
      <section class="card detail-card">
        <h3 class="card-title">Spesifikasi & Stok</h3>
        <div class="detail-grid">
          <div class="item">
            <span class="label">Kode Alat</span>
            <code>{{ alat.kode }}</code>
          </div>
          <div class="item">
            <span class="label">Nama Alat</span>
            <strong>{{ alat.nama }}</strong>
          </div>
          <div class="item">
            <span class="label">Kategori</span>
            <span>{{ alat.kategori?.nama || '-' }}</span>
          </div>
          <div class="item">
            <span class="label">Merek</span>
            <span>{{ alat.merek || '-' }}</span>
          </div>
          <div class="item">
            <span class="label">Lokasi Penyimpanan</span>
            <span>{{ alat.lokasi || '-' }}</span>
          </div>
          <div class="item">
            <span class="label">Kondisi</span>
            <div><StatusBadge :value="alat.kondisi" /></div>
          </div>
          <div class="item">
            <span class="label">Stok Tersedia / Total</span>
            <strong>{{ alat.jumlah_tersedia }} / {{ alat.jumlah_total }} unit</strong>
          </div>
          <div class="item full">
            <span class="label">Keterangan</span>
            <span>{{ alat.keterangan || 'Tidak ada keterangan.' }}</span>
          </div>
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">Riwayat Peminjaman ({{ alat.kode }})</h3>
        <div v-if="riwayat.length" class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Peminjam</th>
                <th class="text-right">Jumlah</th>
                <th>Tgl Pinjam</th>
                <th>Rencana Kembali</th>
                <th>Tgl Kembali</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in riwayat" :key="p.id">
                <td>
                  <code>{{ p.kode }}</code>
                </td>
                <td>
                  <strong>{{ p.nama_peminjam }}</strong>
                  <div class="text-muted">{{ p.nim }}</div>
                </td>
                <td class="text-right">{{ p.jumlah }}</td>
                <td>{{ formatTanggal(p.tanggal_pinjam) }}</td>
                <td>{{ formatTanggal(p.tanggal_kembali_rencana) }}</td>
                <td>{{ p.tanggal_kembali ? formatTanggal(p.tanggal_kembali) : '-' }}</td>
                <td><StatusBadge :value="p.terlambat ? 'terlambat' : p.status" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState
          v-else
          title="Belum ada riwayat peminjaman"
          message="Alat ini belum pernah tercatat dalam transaksi peminjaman."
        />
      </section>
    </template>
  </div>
</template>

<style scoped>
.detail-card {
  margin-bottom: var(--space-4);
}
.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}
.item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.item.full {
  grid-column: 1 / -1;
}
.label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
code {
  align-self: flex-start;
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
@media (max-width: 640px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
