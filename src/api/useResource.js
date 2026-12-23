import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/useAuth.js'
import { getErrorMessage } from './errorMessages.js'

// Loads a list from the backend and keeps its loading and error state.
export function useResource(path) {
  const { authRequest } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const latestRequest = useRef(0)

  const refresh = useCallback(() => {
    const requestId = ++latestRequest.current
    // A slow older response must not overwrite a newer one.
    const isLatest = () => requestId === latestRequest.current

    return authRequest(path).then(
      (result) => {
        if (!isLatest()) return
        setData(result)
        setError('')
      },
      (err) => {
        if (isLatest()) setError(getErrorMessage(err))
      },
    )
  }, [authRequest, path])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { data, error, refresh }
}
