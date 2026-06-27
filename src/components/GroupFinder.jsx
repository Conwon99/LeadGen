import { useState, useMemo } from 'react'
import { useGroupFinder } from '../hooks/useGroupFinder'
import { REGIONS } from '../data/regions'

const REGION_OPTIONS = Object.keys(REGIONS)

export default function GroupFinder({ onAddGroups }) {
  const [region, setRegion] = useState(REGION_OPTIONS[0])
  const [selected, setSelected] = useState(new Set())
  const { status, foundGroups, error, findGroups, reset } = useGroupFinder()

  const groupsByCity = useMemo(() => {
    const map = {}
    for (const g of foundGroups) {
      if (!map[g.city]) map[g.city] = []
      map[g.city].push(g)
    }
    return map
  }, [foundGroups])

  const allUrls = foundGroups.map((g) => g.url)

  function handleFind() {
    setSelected(new Set())
    findGroups(region)
  }

  function toggleOne(url) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(url) ? next.delete(url) : next.add(url)
      return next
    })
  }

  function selectAll() {
    setSelected(new Set(allUrls))
  }

  function deselectAll() {
    setSelected(new Set())
  }

  function handleAdd() {
    const urls = [...selected]
    if (urls.length === 0) return
    onAddGroups(urls)
    reset()
  }

  const isRunning = status === 'starting' || status === 'running'

  return (
    <div className="section-block">
      <h2>Find Groups by Region</h2>
      <p className="hint">
        Automatically search for local business Facebook groups across major towns and cities in the selected region.
        Finds up to 3 groups per location.
      </p>

      <div className="finder-controls">
        <select
          className="region-select"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          disabled={isRunning}
        >
          {REGION_OPTIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button
          className="btn btn-primary"
          onClick={handleFind}
          disabled={isRunning}
        >
          {isRunning ? 'Searching...' : 'Find Groups'}
        </button>
        {(status === 'done' || status === 'error') && (
          <button className="btn btn-sm" onClick={reset} style={{ background: '#f0f2f5', color: '#1a1a2e' }}>
            Reset
          </button>
        )}
      </div>

      {isRunning && (
        <div className="status-banner" style={{ marginTop: 16 }}>
          <span className="spinner" />
          Searching {REGIONS[region]?.length ?? 0} cities in {region} — this may take a minute or two...
        </div>
      )}

      {status === 'error' && (
        <div className="error-banner" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}

      {status === 'done' && foundGroups.length === 0 && (
        <p className="no-leads" style={{ marginTop: 16 }}>
          No groups found. Try again or add groups manually.
        </p>
      )}

      {status === 'done' && foundGroups.length > 0 && (
        <div className="finder-results">
          <div className="finder-results-header">
            <span className="finder-count">
              Found {foundGroups.length} group{foundGroups.length !== 1 ? 's' : ''} across {Object.keys(groupsByCity).length} cities
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-sm" onClick={selectAll} style={{ background: '#f0f2f5', color: '#1a1a2e' }}>
                Select all
              </button>
              <button className="btn btn-sm" onClick={deselectAll} style={{ background: '#f0f2f5', color: '#1a1a2e' }}>
                Deselect all
              </button>
              <button
                className="btn btn-success btn-sm"
                onClick={handleAdd}
                disabled={selected.size === 0}
              >
                Add selected ({selected.size})
              </button>
            </div>
          </div>

          {Object.entries(groupsByCity).map(([city, groups]) => (
            <div key={city} className="city-group">
              <h3 className="city-name">{city}</h3>
              {groups.map((g) => (
                <label key={g.url} className="group-option">
                  <input
                    type="checkbox"
                    checked={selected.has(g.url)}
                    onChange={() => toggleOne(g.url)}
                  />
                  <span className="group-option-name">{g.name}</span>
                  <a
                    href={g.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group-url"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {g.url}
                  </a>
                </label>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
