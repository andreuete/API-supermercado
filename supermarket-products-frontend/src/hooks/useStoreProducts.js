import { useEffect, useState } from 'react'
import storefrontService, { getStorefrontErrorMessage } from '../services/storefrontService'

export function useStoreProducts(params, enabled = true) {
  const [result, setResult] = useState({ items: [], page: 1, pageSize: 12, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const query = JSON.stringify(params)

  useEffect(() => {
    if (!enabled) return undefined

    const controller = new AbortController()
    setLoading(true)
    setError('')
    storefrontService.getProducts(JSON.parse(query), { signal: controller.signal })
      .then((response) => setResult(response))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') {
          setError(getStorefrontErrorMessage(requestError, 'No se pudieron cargar los productos.'))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [attempt, enabled, query])

  return { ...result, loading, error, retry: () => setAttempt((value) => value + 1) }
}
