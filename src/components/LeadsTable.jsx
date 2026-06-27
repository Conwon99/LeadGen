export default function LeadsTable({ leads }) {
  if (leads.length === 0) {
    return <p className="no-leads">No home service business leads found in this group's posts.</p>
  }

  return (
    <div className="leads-table-wrapper">
      <table className="leads-table">
        <thead>
          <tr>
            <th>Business Name</th>
            <th>Facebook Profile</th>
            <th>Website</th>
            <th>Phone</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead, i) => (
            <tr key={i}>
              <td>{lead.businessName || '—'}</td>
              <td>
                {lead.facebookUrl ? (
                  <a href={lead.facebookUrl} target="_blank" rel="noopener noreferrer">
                    {lead.facebookUrl}
                  </a>
                ) : '—'}
              </td>
              <td>
                {lead.website ? (
                  <a href={lead.website} target="_blank" rel="noopener noreferrer">
                    {lead.website}
                  </a>
                ) : '—'}
              </td>
              <td>{lead.phone || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
