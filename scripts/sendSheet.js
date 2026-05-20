// Use the same logic as cron/sendSheet.js for standalone script
const { getSheetAsCsv, getAllSheetsAsAttachments, getAllSheetsAsZip } = require('../helper/services/GoogleSheets/exportSheet');
const { sendMail } = require('../helper/services/mail');
const { getSheetId, getSheetIdSource } = require('../helper/sheetConfig');

(async () => {
  try {
    const spreadsheetId = process.env.DONOR_SHEET_ID || getSheetId()|| '1EuF96LPGdfKviiQXlX1vNf69clToYsespdkwNtwLFVE';
    const sheetName = process.env.SHEET_NAME;
    const recipient = process.env.SCHEDULE_RECIPIENT || process.env.GMAIL_USER || 'sangharsh1008@gmail.com';
    const source = getSheetIdSource();

    if (!spreadsheetId) {
      const envSummary = {
        SHEET_ID: !!process.env.SHEET_ID,
        NEXT_PUBLIC_SHEET_ID: !!process.env.NEXT_PUBLIC_SHEET_ID,
        DONOR_SHEET_ID: !!process.env.DONOR_SHEET_ID,
        SHEET_NAME: !!process.env.SHEET_NAME,
        SCHEDULE_RECIPIENT: !!process.env.SCHEDULE_RECIPIENT,
        GMAIL_USER: !!process.env.GMAIL_USER,
      };
      process.exit(1);
    }

    let attachments = [];
    if (sheetName) {
      const csvBuffer = await getSheetAsCsv(spreadsheetId, sheetName);
      const fileName = `${sheetName || 'sheet'}-${new Date().toISOString().slice(0,10)}.csv`;
      attachments.push({ filename: fileName, content: csvBuffer });
    } else {
      const zipBuffer = await getAllSheetsAsZip(spreadsheetId);
      const zipName = `sheets-${new Date().toISOString().slice(0,10)}.zip`;
      attachments.push({ filename: zipName, content: zipBuffer });
    }

    const info = await sendMail({
      emailTo: recipient,
      subject: `Daily Sheet Export - ${new Date().toISOString().slice(0,10)}`,
      text: `Attached is the latest export of the Google Sheet.`,
      attachments,
    });

    console.log('Sheet sent successfully!', info && info.messageId);
    console.log('Using spreadsheetId:', spreadsheetId, 'Service Account:', process.env.GOOGLE_CLIENT_EMAIL);

    process.exit(0);
  } catch (e) {
    console.log('Using spreadsheetId:', spreadsheetId, 'Service Account:', process.env.GOOGLE_CLIENT_EMAIL);
    process.exit(1);
  }
})();
