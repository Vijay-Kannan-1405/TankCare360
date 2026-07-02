/**
 * Google Apps Script - Web App for TankCare360
 *
 * SETUP:
 * 1. Open Google Sheets and create a new spreadsheet.
 * 2. Add these headers in Row 1:
 *    name | mobile | tank_capacity | amount | discount | final_amount | timestamp | status
 * 3. Go to Extensions > Apps Script.
 * 4. Paste this entire script into the editor.
 * 5. Update the SHEET_ID below with your spreadsheet ID
 *    (the long string in the spreadsheet URL between /d/ and /edit).
 * 6. Click Deploy > New Deployment > Web App.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 7. Copy the deployment URL into your .env as VITE_GOOGLE_SCRIPT_URL.
 * 8. To make the sheet readable by the app, go to File > Share > Publish to web
 *    and publish Sheet1 as "Web page". Then use the spreadsheet ID in the
 *    VITE_GOOGLE_SHEET_URL env variable.
 */

var SHEET_ID = '1_GLBS1ekn5x-LDUICkuQ2rMkQnhVV_JB1LY1tZG8Cio';

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();

    // Handle status update by row number
    if (data.action === 'update_status' && data.row_num) {
      sheet.getRange(data.row_num, 8).setValue(data.status);
      return ContentService.createTextOutput(
        JSON.stringify({ status: 'success', message: 'Status updated' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Default: new entry
    sheet.appendRow([
      data.name,
      data.mobile,
      data.tank_capacity,
      data.amount,
      data.discount,
      data.final_amount,
      new Date().toISOString(),
      data.status || 'upcoming'
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'success' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', message: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'ok', message: 'TankCare360 API is running.' })
  ).setMimeType(ContentService.MimeType.JSON);
}
