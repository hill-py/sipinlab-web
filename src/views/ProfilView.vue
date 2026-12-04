<script setup>
import StatusBadge from '@/components/base/StatusBadge.vue'

// Sementara memakai data tetap (pada Modul 6 dapat memakai store Pinia)
const user = {
  name: 'Admin Laboratorium',
  email: 'admin@sipinlab.test',
  role: 'admin',
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Profil Pengguna</h1>
        <p>Informasi akun petugas yang sedang masuk.</p>
      </div>
    </div>
    <div class="card profil-card">
      <div class="baris">
        <span class="label">Nama Lengkap</span>
        <strong>{{ user.name }}</strong>
      </div>
      <div class="baris">
        <span class="label">Surel</span>
        <span>{{ user.email }}</span>
      </div>
      <div class="baris">
        <span class="label">Peran</span>
        <StatusBadge :value="user.role" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.profil-card {
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.baris {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}
.baris:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.label {
  color: var(--color-text-muted);
}
</style>
