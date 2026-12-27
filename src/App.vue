<template><router-view /></template>

<script setup>
import { useQuasar } from 'quasar'
import { ICONS } from '@/config/icons.js'

// Icon names such as "sym_r_home" become inline SVG paths.
useQuasar().iconMapFn = (name) => name.startsWith('sym_r_') ? { icon: ICONS[name.slice(6)] } : undefined
</script>
