const SHEET_NAME = 'Responses';
const MAX_NAME_LENGTH = 80;
const MAX_TEXT_LENGTH = 1000;

function doGet(event) {
  const params = event.parameter || {};
  const callback = /^[A-Za-z_$][\w$]*$/.test(params.callback || '') ? params.callback : '';
  let response;

  try {
    const sheet = getResponseSheet();
    if (params.action === 'list') {
      const rows = sheet.getDataRange().getValues().slice(1);
      const reviews = rows
        .filter((row) => row[1] === 'review')
        .reverse()
        .slice(0, 50)
        .map((row) => ({
          name: String(row[2]),
          stars: Number(row[4]),
          text: String(row[3])
        }));
      response = { ok: true, reviews: reviews };
    } else if (params.action === 'feedback' || params.action === 'review') {
      const name = cleanText(params.name, MAX_NAME_LENGTH);
      const text = cleanText(params.text, MAX_TEXT_LENGTH);
      if (!name || !text) throw new Error('Nama dan pesan wajib diisi.');

      let stars = '';
      if (params.action === 'review') {
        stars = Number(params.stars);
        if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
          throw new Error('Rating harus antara 1 sampai 5.');
        }
      }
      sheet.appendRow([
        new Date(),
        params.action,
        safeSheetValue(name),
        safeSheetValue(text),
        stars
      ]);
      response = { ok: true };
    } else {
      throw new Error('Aksi tidak dikenal.');
    }
  } catch (error) {
    response = { ok: false, error: error.message };
  }

  const body = callback
    ? callback + '(' + JSON.stringify(response) + ');'
    : JSON.stringify(response);
  return ContentService.createTextOutput(body).setMimeType(
    callback ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON
  );
}

function getResponseSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Apps Script harus terhubung ke Google Spreadsheet.');
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow(['Timestamp', 'Type', 'Name', 'Message', 'Stars']);
  }
  return sheet;
}

function cleanText(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

function safeSheetValue(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
