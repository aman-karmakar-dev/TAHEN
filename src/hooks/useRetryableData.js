import { useCallback, useState } from 'react'
import { useAsyncData } from './useAsyncData'

/* Adds a retry signal to the existing data hook without changing it. */
export function useRetryableData(fetcher) {
  const [attempt, setAttempt] = useState(0)

  const wrapped = useCallback(() => {
    // Attempt is a retry signal: changing it creates a new fetcher reference.
    void attempt
    return fetcher()
  }, [fetcher, attempt])

  const state = useAsyncData(wrapped)
  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { ...state, retry }
}
