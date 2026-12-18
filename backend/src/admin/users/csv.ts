/**
 * Spreadsheet-safe CSV. Cells that begin with = + - @ (or a tab / carriage return) are executed as
 * formulas by Excel and Sheets, so they are prefixed with an apostrophe. Everything is quoted.
 */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? '' : value instanceof Date ? value.toISOString() : String(value);
  // Test the raw value first: flattening newlines would hide a leading CR/LF in front of a formula.
  const risky = /^[\t\r\n ]*[=+\-@]/.test(s) || /^[\t\r]/.test(s);
  s = s.replace(/\r?\n|\r/g, ' ');
  if (risky) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\r\n') + '\r\n';
}
