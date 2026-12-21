// RFC 4180 CSV with protection against spreadsheet formula injection.
export function toCsv(rows, columns) {
  const esc = (val) => {
    let s = val === null || val === undefined ? '' : String(val);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = columns.map((c) => esc(c.label)).join(',');
  const lines = rows.map((r) => columns.map((c) => esc(c.value(r))).join(','));
  return '\uFEFF' + [header, ...lines].join('\r\n');
}
