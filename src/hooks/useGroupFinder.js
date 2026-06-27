import { useState, useRef, useCallback, useEffect } from 'react'

const POLL_INTERVAL_MS = 10_000
const TERMINAL_FAILED = ['FAILED', 'ABORTED', 'TIMED-OUT']

export function useGroupFinder() {
  const [status, setStatus] = useState('idle')
  const [foundGroups, setFoundGroups] = useState([])
  const [error, setError] = useState(null)
  const pollRef = useRef(null)
  const runIdRef = useRef(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const pollForGroups = useCallback(async () => {
    try {
      const res = await fetch(`/api/poll-find-groups?runId=${runIdRef.current}`)
      const data = await res.json()

      if (data.status === 'SUCCEEDED') {
        stopPolling()
        setFoundGroups(data.groups || [])
        setStatus('done')
      } else if (TERMINAL_FAILED.includes(data.status)) {
        stopPolling()
        setStatus('error')
        setError(data.error || `Run ${data.status.toLowerCase()}`)
      }
    } catch (err) {
      stopPolling()
      setStatus('error')
      setError(err.message)
    }
  }, [stopPolling])

  const findGroups = useCallback(async (region) => {
    stopPolling()
    setStatus('starting')
    setFoundGroups([])
    setError(null)

    try {
      const res = await fetch('/api/find-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ region }),
      })
      const data = await res.json()

      if (!res.ok || !data.runId) {
        throw new Error(data.error || 'Failed to start group search')
      }

      runIdRef.current = data.runId
      setStatus('running')
      pollForGroups()
      pollRef.current = setInterval(pollForGroups, POLL_INTERVAL_MS)
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }, [pollForGroups, stopPolling])

  const reset = useCallback(() => {
    stopPolling()
    setStatus('idle')
    setFoundGroups([])
    setError(null)
  }, [stopPolling])

  useEffect(() => () => stopPolling(), [stopPolling])

  return { status, foundGroups, error, findGroups, reset }
}
