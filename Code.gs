// Flurfunk Studie – Speicher-Endpoint
// In Google Sheets: Erweiterungen > Apps Script > diesen Code einfügen > Bereitstellen als Web-App
// DASHBOARD_KEY = Passwort für das Dashboard (dashboard.html). Selbst wählen und geheim halten.

const SHEET_NAME = 'Antworten';
const DASHBOARD_KEY = 'HIER-EIN-PASSWORT-EINTRAGEN';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Neue Antwort speichern
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const sh = sheet_();
    const headers = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    Object.keys(data).forEach(k => { if (headers.indexOf(k) === -1) headers.push(k); });
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    const row = headers.map(h => {
      let v = data[h] === undefined || data[h] === null ? '' : String(data[h]);
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      return v;
    });
    sh.appendRow(row);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Antworten fürs Dashboard lesen (nur mit Passwort)
function doGet(e) {
  const key = e && e.parameter && e.parameter.key;
  if (!key) return json_({ ok: true, info: 'Flurfunk-Endpoint läuft' });
  if (key !== DASHBOARD_KEY || DASHBOARD_KEY === 'HIER-EIN-PASSWORT-EINTRAGEN') return json_({ ok: false, error: 'Falsches Passwort' });
  const sh = sheet_();
  if (!sh.getLastRow()) return json_({ ok: true, rows: [] });
  const values = sh.getDataRange().getDisplayValues();
  const headers = values.shift();
  const rows = values.map(r => { const o = {}; headers.forEach((h, i) => o[h] = r[i]); return o; });
  return json_({ ok: true, rows: rows });
}
