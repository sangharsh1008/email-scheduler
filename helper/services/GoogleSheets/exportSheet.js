// Minimal exportSheet.js for scheduler
const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');
const JSZip = require('jszip');

const getDoc = (spreadsheetKey) => {
  const creds = {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  };
  const serviceAccountAuth = new JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return new GoogleSpreadsheet(spreadsheetKey, serviceAccountAuth);
};

const streamToBuffer = async (rows, headers) => {
  const lines = [];
  lines.push(headers.join(','));
  for (const row of rows) {
    const cols = headers.map(h => {
      let v = row[h] === undefined || row[h] === null ? '' : String(row[h]);
      if (v.includes(',') || v.includes('"') || v.includes('\n')) {
        v = '"' + v.replace(/"/g, '""') + '"';
      }
      return v;
    });
    lines.push(cols.join(','));
  }
  return Buffer.from(lines.join('\n'));
};

exports.getSheetAsCsv = async (spreadsheetId, sheetName) => {
  const doc = getDoc(spreadsheetId);
  await doc.loadInfo();
  const sheet = sheetName ? doc.sheetsByTitle[sheetName] : doc.sheetsByIndex[0];
  if (!sheet) throw new Error('Sheet not found');
  await sheet.loadHeaderRow();
  const rows = await sheet.getRows();
  const headers = sheet.headerValues;
  return await streamToBuffer(rows, headers);
};

exports.getAllSheetsAsZip = async (spreadsheetId) => {
  const doc = getDoc(spreadsheetId);
  await doc.loadInfo();
  const zip = new JSZip();
  for (const sheet of doc.sheetsByIndex) {
    await sheet.loadHeaderRow();
    const rows = await sheet.getRows();
    const headers = sheet.headerValues;
    const buffer = await streamToBuffer(rows, headers);
    const safeTitle = sheet.title.replace(/[^a-z0-9-_ ]/gi, '_');
    zip.file(`${safeTitle}.csv`, buffer);
  }
  return await zip.generateAsync({ type: 'nodebuffer' });
};
