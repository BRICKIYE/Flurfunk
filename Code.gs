// Flurfunk Umfrage – Speicher-Endpoint
// In Google Sheets: Erweiterungen > Apps Script > diesen Code einfügen > Bereitstellen als Web-App

const SHEET_NAME = 'Antworten';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // Kopfzeile automatisch anlegen bzw. um neue Felder erweitern
    const headers = sh.getLastRow()
      ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      : [];
    Object.keys(data).forEach(k => { if (headers.indexOf(k) === -1) headers.push(k); });
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');

    // Werte eintragen (Formel-Injection verhindern)
    const row = headers.map(h => {
      let v = data[h] === undefined || data[h] === null ? '' : String(data[h]);
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      return v;
    });
    sh.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Flurfunk-Endpoint läuft ✔');
}
