export function exportLeadsAsCSV(leads, groupUrl) {
  const headers = ['Business Name', 'Facebook URL', 'Website', 'Phone']
  const escape = (val) => `"${String(val || '').replace(/"/g, '""')}"`

  const rows = leads.map((l) => [
    escape(l.businessName),
    escape(l.facebookUrl),
    escape(l.website),
    escape(l.phone),
  ])

  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const slug = groupUrl
    .replace(/https?:\/\/(www\.)?facebook\.com\/groups\//i, '')
    .replace(/\//g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40)

  const a = document.createElement('a')
  a.href = url
  a.download = `leads-${slug}-${Date.now()}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
