const SHEET_URL = import.meta.env.VITE_GOOGLE_SHEET_URL;
const SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

// Columns where we prefer the formatted string (f) over raw value (v)
const PREFER_FORMATTED = new Set(['mobile', 'timestamp']);

function parseTable(data) {
  if (!data.table || !data.table.rows) {
    return [];
  }

  const headers = data.table.cols.map((col) => col.label || col.id);

  return data.table.rows.map((row, rowIndex) => {
    const entry = {};
    row.c.forEach((cell, idx) => {
      const key = headers[idx];
      if (!cell) {
        entry[key] = '';
      } else if (PREFER_FORMATTED.has(key) && cell.f) {
        entry[key] = cell.f;
      } else {
        entry[key] = cell.v ?? '';
      }
    });
    // Row number in the sheet (1-based, +2 because row 1 is headers, index is 0-based)
    entry._rowNum = rowIndex + 2;
    return entry;
  });
}

/**
 * Fetch all rows from the published Google Sheet.
 */
export async function fetchSheetData() {
  if (!SHEET_URL) {
    throw new Error('VITE_GOOGLE_SHEET_URL is not set. Check your .env file and restart the dev server.');
  }

  const response = await fetch(SHEET_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet data: ${response.status}`);
  }

  const text = await response.text();

  // The response is JSONP-like:
  //   /*O_o*/\ngoogle.visualization.Query.setResponse({...});
  // Use a greedy match to capture everything inside setResponse(...)
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]+)\);?\s*$/);
  if (match) {
    return parseTable(JSON.parse(match[1]));
  }

  // Fallback: try parsing as plain JSON
  return parseTable(JSON.parse(text));
}

/**
 * Submit a new customer entry to the Google Apps Script web app.
 */
export async function submitEntry(payload) {
  const response = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ ...payload, status: 'upcoming' }),
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Submission failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Update status of an entry (e.g. upcoming → completed).
 * Uses row number for reliable matching.
 */
export async function updateEntryStatus(rowNum, status) {
  const response = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({
      action: 'update_status',
      row_num: rowNum,
      status,
    }),
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Status update failed: ${response.status}`);
  }

  return response.json();
}
