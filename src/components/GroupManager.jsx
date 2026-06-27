import { useState, useRef } from 'react'
import { parseGroupCSV } from '../utils/csvParser'

export default function GroupManager({ onAddGroup, onAddGroups }) {
  const [manualUrl, setManualUrl] = useState('')
  const [manualError, setManualError] = useState('')
  const [csvStatus, setCsvStatus] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  function isValidGroupUrl(url) {
    return url.includes('facebook.com/groups/') || url.includes('fb.com/groups/')
  }

  function handleManualAdd(e) {
    e.preventDefault()
    const url = manualUrl.trim()
    if (!url) return
    if (!isValidGroupUrl(url)) {
      setManualError('Please enter a valid Facebook group URL (must contain facebook.com/groups/)')
      return
    }
    onAddGroup(url)
    setManualUrl('')
    setManualError('')
  }

  async function handleFile(file) {
    if (!file) return
    setCsvStatus('Parsing CSV...')
    try {
      const urls = await parseGroupCSV(file)
      if (urls.length === 0) {
        setCsvStatus('No valid Facebook group URLs found in the CSV.')
        return
      }
      onAddGroups(urls)
      setCsvStatus(`Added ${urls.length} group${urls.length !== 1 ? 's' : ''} from CSV.`)
    } catch {
      setCsvStatus('Failed to parse CSV. Make sure it is a valid CSV file.')
    }
  }

  function handleFileChange(e) {
    handleFile(e.target.files[0])
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="group-manager">
      <div className="section-block">
        <h2>Add Facebook Groups</h2>

        <form className="manual-form" onSubmit={handleManualAdd}>
          <input
            type="url"
            placeholder="https://www.facebook.com/groups/your-group"
            value={manualUrl}
            onChange={(e) => {
              setManualUrl(e.target.value)
              setManualError('')
            }}
            className="url-input"
          />
          <button type="submit" className="btn btn-primary">
            Add Group
          </button>
        </form>
        {manualError && <p className="error-text">{manualError}</p>}
      </div>

      <div className="section-block">
        <h3>Or Upload a CSV</h3>
        <p className="hint">
          CSV should have a column named <code>url</code>, <code>group_url</code>, or{' '}
          <code>facebook_url</code>. If no header matches, the first column is used.
        </p>
        <div
          className={`dropzone${dragging ? ' dragging' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span>Drop CSV here or click to browse</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>
        {csvStatus && <p className="csv-status">{csvStatus}</p>}
      </div>
    </div>
  )
}
