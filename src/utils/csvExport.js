/**
 * Exports an array of objects to a downloadable CSV file in the browser.
 */
export function exportToCsv(filename, rows, columns) {
  if (!Array.isArray(rows) || rows.length === 0) return false

  const cols = columns || Object.keys(rows[0]).map((key) => ({ key, label: key }))
  const escapeCell = (value) => {
    const str = value === null || value === undefined ? '' : String(value)
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const headerLine = cols.map((col) => escapeCell(col.label)).join(',')
  const bodyLines = rows.map((row) =>
    cols.map((col) => {
      const value = typeof col.accessor === 'function' ? col.accessor(row) : row[col.key]
      return escapeCell(value)
    }).join(',')
  )

  const csvContent = [headerLine, ...bodyLines].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return true
}
