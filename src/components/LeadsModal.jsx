import { useEffect } from 'react'
import { useScrape } from '../hooks/useScrape'
import LeadsTable from './LeadsTable'
import CSVExportButton from './CSVExportButton'

const STATUS_MESSAGES = {
  idle: null,
  starting: 'Starting Apify actor...',
  running: 'Scraping group posts — this typically takes 3–15 minutes for 1,000 posts. Checking for results every 10 seconds...',
  extracting: 'Posts retrieved! Extracting home service leads...',
  done: null,
  error: null,
}

export default function LeadsModal({ group, onClose }) {
  const { status, leads, error, startScrape } = useScrape(group.url)

  useEffect(() => {
    startScrape()
  }, [group.url])

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>Leads</h2>
            <p className="modal-subtitle">
              <a href={group.url} target="_blank" rel="noopener noreferrer">
                {group.url}
              </a>
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {STATUS_MESSAGES[status] && (
            <div className="status-banner">
              {(status === 'starting' || status === 'running' || status === 'extracting') && (
                <span className="spinner" />
              )}
              {STATUS_MESSAGES[status]}
            </div>
          )}

          {status === 'error' && (
            <div className="error-banner">
              <strong>Error:</strong> {error}
              <button className="btn btn-primary btn-sm retry-btn" onClick={startScrape}>
                Retry
              </button>
            </div>
          )}

          {status === 'done' && (
            <>
              <div className="leads-header">
                <span>{leads.length} lead{leads.length !== 1 ? 's' : ''} found</span>
                {leads.length > 0 && (
                  <CSVExportButton leads={leads} groupUrl={group.url} />
                )}
              </div>
              <LeadsTable leads={leads} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
