// jsPDF is lazy-loaded to keep initial bundle small

// Brand colors
const NAVY   = [27,  58, 107];   // #1B3A6B
const GREEN  = [76, 175,  80];   // #4CAF50
const BLUE   = [43, 159, 217];   // #2B9FD9
const WHITE  = [255, 255, 255];
const LIGHT  = [244, 246, 250];  // page background
const GREY   = [120, 130, 150];
const DARK   = [30,  40,  60];

// Load an image URL and return base64 data URI, or null on failure
async function loadImageAsDataURL(src) {
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror   = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateInvoicePDF(entry) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const W = doc.internal.pageSize.getWidth();   // 210
  const H = doc.internal.pageSize.getHeight();  // 297

  const isCompleted = entry.status === 'completed';
  const docLabel    = isCompleted ? 'INVOICE' : 'ESTIMATE';

  // ── Helper utilities ────────────────────────────────────────────────────
  const rgb = (arr) => ({ r: arr[0], g: arr[1], b: arr[2] });

  function rect(x, y, w, h, color) {
    doc.setFillColor(...color);
    doc.rect(x, y, w, h, 'F');
  }

  function text(str, x, y, { size = 10, bold = false, color = DARK, align = 'left' } = {}) {
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setTextColor(...color);
    doc.text(String(str), x, y, { align });
  }

  function hLine(y, color = [220, 225, 235], lw = 0.3) {
    doc.setDrawColor(...color);
    doc.setLineWidth(lw);
    doc.line(14, y, W - 14, y);
  }

  // ── PAGE BACKGROUND ─────────────────────────────────────────────────────
  rect(0, 0, W, H, WHITE);

  // ── HEADER BAND ─────────────────────────────────────────────────────────
  rect(0, 0, W, 42, NAVY);

  // Try to load logo from /logo.png
  const logoData = await loadImageAsDataURL('/logo.png');

  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', 12, 4, 34, 34);
    } catch { /* skip if format not supported */ }
  }

  const textX = logoData ? 52 : 14;

  // Company name: "Tank" in white, "Care360" in green
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...WHITE);
  doc.text('Tank', textX, 18);
  const tankW = doc.getTextWidth('Tank');
  doc.setTextColor(...GREEN);
  doc.text('Care360', textX + tankW, 18);

  // Tagline
  text('Clean Tanks. Safe Water.', textX, 26, { size: 9, color: [180, 200, 230] });

  // Doc type badge (top-right)
  const badgeColor = isCompleted ? GREEN : BLUE;
  rect(W - 46, 8, 36, 12, badgeColor);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...WHITE);
  doc.text(docLabel, W - 28, 16.5, { align: 'center' });

  // ── INVOICE META ─────────────────────────────────────────────────────────
  let y = 54;

  rect(14, y - 5, W - 28, 22, LIGHT);
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.4);
  doc.rect(14, y - 5, W - 28, 22);

  text('Date',          18,  y + 2,  { size: 8, color: GREY });
  text('Ref #',         80,  y + 2,  { size: 8, color: GREY });
  text('Status',        W - 52, y + 2, { size: 8, color: GREY });

  text(entry.timestamp || '—', 18, y + 9, { size: 9, bold: true });
  text(`TC-${String(entry._rowNum || '').padStart(4, '0')}`, 80, y + 9, { size: 9, bold: true });
  const statusColor = isCompleted ? GREEN : BLUE;
  text(isCompleted ? 'Completed ✓' : 'Upcoming', W - 52, y + 9, { size: 9, bold: true, color: statusColor });

  y += 28;

  // ── CUSTOMER SECTION ─────────────────────────────────────────────────────
  // Section label
  rect(14, y, W - 28, 8, NAVY);
  text('BILL TO', 18, y + 5.5, { size: 8, bold: true, color: WHITE });
  y += 12;

  text(entry.name || '—',   18, y,      { size: 13, bold: true });
  y += 7;
  text(`Mobile: ${entry.mobile || '—'}`, 18, y, { size: 10, color: GREY });
  y += 14;

  hLine(y);
  y += 8;

  // ── DELIVERY DETAILS TABLE ───────────────────────────────────────────────
  // Table header
  rect(14, y - 5, W - 28, 10, NAVY);
  const cols = [18, 95, 140, W - 18];
  text('Description',      cols[0], y + 2, { size: 9, bold: true, color: WHITE });
  text('Details',          cols[1], y + 2, { size: 9, bold: true, color: WHITE });
  text('Amount',           cols[2], y + 2, { size: 9, bold: true, color: WHITE });
  y += 14;

  // Row: Tank Capacity
  rect(14, y - 5, W - 28, 10, [248, 250, 253]);
  text('Tank Capacity',             cols[0], y + 2, { size: 9 });
  text(`${entry.tank_capacity || 0} Litres`, cols[1], y + 2, { size: 9 });
  text('—',                         cols[2], y + 2, { size: 9 });
  y += 12;

  // Row: Water Delivery Charge
  text('Water Delivery Charge',     cols[0], y + 2, { size: 9 });
  text('Per 1000L rate',            cols[1], y + 2, { size: 9, color: GREY });
  text(`₹${entry.amount || '0'}`,   cols[2], y + 2, { size: 9 });
  y += 12;

  // Row: Discount
  rect(14, y - 5, W - 28, 10, [248, 250, 253]);
  text('Discount',                  cols[0], y + 2, { size: 9 });
  text('Special discount applied',  cols[1], y + 2, { size: 9, color: GREY });
  doc.setTextColor(...[220, 53, 69]);
  doc.setFontSize(9);
  doc.text(`-₹${entry.discount || '0'}`, cols[2], y + 2);
  y += 16;

  hLine(y, NAVY, 0.6);
  y += 6;

  // ── TOTAL ROW ────────────────────────────────────────────────────────────
  rect(14, y - 2, W - 28, 14, NAVY);
  text('TOTAL AMOUNT',  18,       y + 7.5, { size: 11, bold: true, color: WHITE });
  text(`₹${entry.final_amount || '0'}`, W - 18, y + 7.5, { size: 14, bold: true, color: GREEN, align: 'right' });
  y += 24;

  // ── NOTES ────────────────────────────────────────────────────────────────
  if (!isCompleted) {
    rect(14, y, W - 28, 12, [255, 251, 230]);
    doc.setDrawColor(...BLUE);
    doc.setLineWidth(0.3);
    doc.rect(14, y, W - 28, 12);
    text('Note: This is an estimate. Final amount may vary.', 18, y + 7.5, { size: 8.5, color: [120, 90, 0] });
    y += 18;
  }

  // ── FOOTER ───────────────────────────────────────────────────────────────
  const footerY = H - 20;
  rect(0, footerY - 4, W, 24, LIGHT);
  hLine(footerY - 4, [200, 210, 225], 0.5);

  text('Thank you for choosing TankCare360!', W / 2, footerY + 3,  { size: 10, bold: true, color: NAVY, align: 'center' });
  text('Clean Tanks. Safe Water.',            W / 2, footerY + 9,  { size: 8, color: GREY, align: 'center' });
  text(`Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
       W / 2, footerY + 14.5, { size: 7, color: [180, 190, 205], align: 'center' });

  // ── SAVE ─────────────────────────────────────────────────────────────────
  const fileName = `TankCare360_${docLabel}_${entry.name || 'Customer'}_${entry._rowNum || Date.now()}.pdf`;
  doc.save(fileName);
}
