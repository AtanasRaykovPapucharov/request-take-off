import { computed } from 'vue'
import { useSettings } from '@/stores/settings.js'
import gift from '@/config/gift.js'

/** The dedication from the config file, or the one typed in Settings on this device. */
export const useDedication = () => { const s = useSettings(); return computed(() => ({ ...(gift[s.locale] || gift.bg), ...(s.gift || {}) })) }
