<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getPeminjamanById } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()

const data = ref(null)
const loading = ref(true)
const galat = ref('')

function cetak() {
  window.print()
}

onMounted(async () => {
  try {
    data.value = await getPeminjamanById(props.id)
    setTimeout(() => {
      window.print()
    }, 400)
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="print-page">
    <div class="no-print toolbar-cetak">
      <BaseButton variant="secondary" @click="router.push('/peminjaman')">Kembali</BaseButton>
      <BaseButton v-if="data" @click="cetak">Cetak Sekarang</BaseButton>
    </div>

    <AlertMessage :message="galat" />
    <p v-if="loading" class="text-muted">Menyiapkan bukti transaksi...</p>

    <article v-if="data" class="bukti-box">
      <header class="kop">
        <div>
          <h1>SIPINLAB</h1>
          <p>Sistem Informasi Peminjaman Alat Laboratorium</p>
        </div>
        <div class="kode-box">
          <span>Kode Transaksi</span>
          <strong>{{ data.kode }}</strong>
        </div>
      </header>

      <h2 class="judul-bukti">BUKTI TRANSAKSI PEMINJAMAN ALAT</h2>

      <table class="tabel-ringkas">
        <tbody>
          <tr>
            <th>Nama Peminjam</th>
            <td>{{ data.nama_peminjam }}</td>
          </tr>
          <tr>
            <th>NIM</th>
            <td>{{ data.nim }}</td>
          </tr>
          <tr>
            <th>Alat Dipinjam</th>
            <td>{{ data.alat?.nama }} ({{ data.alat?.kode }})</td>
          </tr>
          <tr>
            <th>Jumlah Unit</th>
            <td>{{ data.jumlah }} unit</td>
          </tr>
          <tr>
            <th>Tanggal Pinjam</th>
            <td>{{ formatTanggal(data.tanggal_pinjam) }}</td>
          </tr>
          <tr>
            <th>Rencana Kembali</th>
            <td>{{ formatTanggal(data.tanggal_kembali_rencana) }}</td>
          </tr>
          <tr>
            <th>Tanggal Kembali Aktual</th>
            <td>
              {{
                data.tanggal_kembali ? formatTanggal(data.tanggal_kembali) : 'Belum dikembalikan'
              }}
            </td>
          </tr>
          <tr>
            <th>Status</th>
            <td class="kapital">{{ data.status }}</td>
          </tr>
          <tr>
            <th>Catatan</th>
            <td>{{ data.catatan || '-' }}</td>
          </tr>
        </tbody>
      </table>

      <footer class="ttd-grid">
        <div>
          <p>Peminjam,</p>
          <div class="garis-ttd">{{ data.nama_peminjam }}</div>
        </div>
        <div>
          <p>Petugas Laboratorium,</p>
          <div class="garis-ttd">{{ data.petugas?.name || 'Petugas Lab' }}</div>
        </div>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.print-page {
  max-width: 720px;
  margin: 24px auto;
  padding: 0 16px;
}
.toolbar-cetak {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.bukti-box {
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 32px;
}
.kop {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #0f172a;
  padding-bottom: 16px;
  margin-bottom: 20px;
}
.kop h1 {
  margin: 0;
  font-size: 20px;
}
.kop p {
  margin: 4px 0 0;
  color: var(--color-text-muted);
  font-size: 13px;
}
.kode-box {
  text-align: right;
  display: flex;
  flex-direction: column;
  font-size: 13px;
}
.judul-bukti {
  text-align: center;
  font-size: 16px;
  margin: 0 0 20px;
  letter-spacing: 0.5px;
}
.tabel-ringkas {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 32px;
}
.tabel-ringkas th,
.tabel-ringkas td {
  border: 1px solid #cbd5e1;
  padding: 10px 12px;
  text-align: left;
  font-size: 14px;
}
.tabel-ringkas th {
  width: 38%;
  background: #f8fafc;
}
.kapital {
  text-transform: capitalize;
}
.ttd-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  text-align: center;
  font-size: 14px;
}
.garis-ttd {
  margin-top: 64px;
  border-top: 1px solid #0f172a;
  padding-top: 6px;
  font-weight: 600;
}

@media print {
  .no-print {
    display: none !important;
  }
  .print-page {
    margin: 0;
    padding: 0;
    max-width: 100%;
  }
  .bukti-box {
    border: none;
    padding: 0;
  }
}
</style>
