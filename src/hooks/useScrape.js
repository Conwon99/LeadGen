import { useState, useRef, useCallback, useEffect } from 'react'
import { extractLeads } from '../utils/leadExtractor'

const POLL_INTERVAL_MS = 10_000
const TERMINAL_FAILED = ['FAILED', 'ABORTED', 'TIMED-OUT']

export function useScrape(groupUrl) {
  const [status, setStatus] = useState('idle')
  const [leads, setLeads] = useState([])
  const [error, setError] = useState(null)
  const pollRef = useRef(null)
  const runIdRef = useRef(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const pollForResults = useCallback(async () => {
    try {
      const res = await fetch(`/api/poll-results?runId=${runIdRef.current}`)
      const data = await res.json()

      if (data.status === 'SUCCEEDED') {
        stopPolling()
        setStatus('extracting')
        const extracted = extractLeads(data.items || [])
        setLeads(extracted)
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

  const startScrape = useCallback(async () => {
    stopPolling()
    setStatus('starting')
    setLeads([])
    setError(null)

    try {
      const res = await fetch('/api/start-scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupUrl }),
      })
      const data = await res.json()

      if (!res.ok || !data.runId) {
        throw new Error(data.error || 'Failed to start scrape')
      }

      runIdRef.current = data.runId
      setStatus('running')
      pollForResults()
      pollRef.current = setInterval(pollForResults, POLL_INTERVAL_MS)
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }, [groupUrl, pollForResults, stopPolling])

  useEffect(() => () => stopPolling(), [stopPolling])

  return { status, leads, error, startScrape }
}
