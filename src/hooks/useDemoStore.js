import { useSyncExternalStore } from 'react'
import { getServerSnapshot, getSnapshot, subscribe } from '../lib/demoStore'

export function useDemoStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
