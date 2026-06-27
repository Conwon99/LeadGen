import { exportLeadsAsCSV } from '../utils/csvExporter'

export default function CSVExportButton({ leads, groupUrl }) {
  return (
    <button
      className="btn btn-success"
      onClick={() => exportLeadsAsCSV(leads, groupUrl)}
    >
      Export {leads.length} Lead{leads.length !== 1 ? 's' : ''} as CSV
    </button>
  )
}
