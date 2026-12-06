function csvCell(value: string) {
  // Spreadsheet apps can evaluate formulas even inside a quoted CSV field.
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function formatContactsCsv(contacts: AsyncIterable<{ email: string; capturedAt: string }>) {
  const rows = ["\uFEFFAdresse e-mail;Date de collecte (UTC)"];
  for await (const { email, capturedAt } of contacts) {
    rows.push(csvCell(email) + ";" + csvCell(capturedAt));
  }
  return rows.join("\r\n") + "\r\n";
}
