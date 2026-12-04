export function exportToCSV(data, columns, filename = 'export') {
  if (!data || data.length === 0) return;

  const headers = columns
    .filter(col => col.accessor)
    .map(col => col.header || col.accessor);

  const accessors = columns
    .filter(col => col.accessor)
    .map(col => col.accessor);

  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      accessors.map(acc => {
        const val = String(row[acc] ?? '').replace(/"/g, '""');
        return `"${val}"`;
      }).join(',')
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
