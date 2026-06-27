import Papa from 'papaparse'

const URL_COLUMN_NAMES = ['url', 'URL', 'group_url', 'facebook_url', 'link', 'Link', 'Group URL', 'Facebook URL']

export function parseGroupCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields || []
        const urlCol = headers.find((h) => URL_COLUMN_NAMES.includes(h)) || headers[0]

        if (!urlCol) {
          resolve([])
          return
        }

        const urls = results.data
          .map((row) => (row[urlCol] || '').trim())
          .filter((u) => u.includes('facebook.com/groups/') || u.includes('fb.com/groups/'))

        resolve(urls)
      },
      error: reject,
    })
  })
}
