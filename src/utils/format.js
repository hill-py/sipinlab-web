export function formatTanggal(tanggal) {
  if (!tanggal) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${tanggal}T00:00:00`))
}

export function tanggalInput(tambahHari = 0) {
  const d = new Date()
  d.setDate(d.getDate() + tambahHari)
  const bulan = String(d.getMonth() + 1).padStart(2, '0')
  const hari = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${bulan}-${hari}`
}

export const opsiKondisi = [
  { value: 'baik', label: 'Baik' },
  { value: 'rusak_ringan', label: 'Rusak ringan' },
  { value: 'rusak_berat', label: 'Rusak berat' },
]
