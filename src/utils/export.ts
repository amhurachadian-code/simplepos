function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function safeValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/** Export data menjadi CSV dengan BOM agar terbaca Excel. */
export function exportToCSV(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [headers.map(safeValue).join(','), ...rows.map((r) => r.map(safeValue).join(','))];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

/** Export data menjadi file Excel (format HTML .xls). */
export function exportToExcel(filename: string, title: string, headers: string[], rows: unknown[][]) {
  const tableHtml = `
    <table border="1">
      <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"><title>${title}</title></head><body>${tableHtml}</body></html>`;
  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  downloadBlob(blob, filename);
}

/** Export ke PDF dengan membuka jendela cetak berisi tabel laporan. */
export function exportToPDF(filename: string, title: string, headers: string[], rows: unknown[][]) {
  const tableHtml = `
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12px">
      <thead><tr>${headers.map((h) => `<th style="background:#f1f5f9;text-align:left">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><title>${filename}</title><style>body{font-family:Arial,sans-serif;margin:24px}h1{font-size:18px}</style></head><body><h1>${title}</h1>${tableHtml}<script>window.onload=function(){window.print();}</script></body></html>`);
  win.document.close();
  win.focus();
}
