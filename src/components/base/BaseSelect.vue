<script setup>
const model = defineModel({ type: [String, Number], default: '' })

defineProps({
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  error: { type: [String, Array], default: '' },
  required: { type: Boolean, default: false },
})

const id = `select-${Math.random().toString(36).slice(2, 9)}`
</script>

<template>
  <div class="field">
    <label v-if="label" :for="id" class="field-label">
      {{ label }} <span v-if="required" class="wajib">*</span>
    </label>
    <select :id="id" v-model="model" class="field-control" :class="{ invalid: error }">
      <option v-if="placeholder" value="">{{ placeholder }}</option>
      <option v-for="opsi in options" :key="opsi.value" :value="opsi.value">
        {{ opsi.label }}
      </option>
    </select>
    <small v-if="error" class="field-error">{{ Array.isArray(error) ? error[0] : error }}</small>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-weight: 600;
}
.wajib {
  color: var(--color-danger);
}
.field-control {
  height: 40px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
}
.field-control:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
}
.field-control.invalid {
  border-color: var(--color-danger);
}
.field-error {
  color: var(--color-danger);
}
</style>
