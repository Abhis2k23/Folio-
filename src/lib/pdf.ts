import { jsPDF } from 'jspdf';
import {
  calculateInvoiceTotals,
  CURRENCIES,
  formatCurrency,
  formatShortDate,
  InvoiceDraft,
  roundMoney,
} from '../types/invoice';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [15, 61, 62];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return [15, 61, 62];
  return [r, g, b];
}

function pdfCurrency(amount: number, currency: InvoiceDraft['currency']): string {
  // jsPDF core Helvetica supports standard ASCII & common symbols; fall back safely for INR/JPY if needed
  const formatted = formatCurrency(amount, currency);
  if (currency === 'INR') {
    const decimals = CURRENCIES.INR.decimals;
    const num = Number.isFinite(amount) ? amount : 0;
    return `INR ${num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }
  return formatted;
}

export function exportInvoiceToPdf(invoice: InvoiceDraft): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const contentW = pageW - marginX * 2;
  const [ar, ag, ab] = hexToRgb(invoice.accentColor);

  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.discountType,
    invoice.discountValue,
    invoice.taxRate,
    invoice.taxAfterDiscount,
    invoice.currency
  );
  const decimals = CURRENCIES[invoice.currency]?.decimals ?? 2;

  let y = 0;

  // Header treatment by template style
  if (invoice.templateStyle === 'modern') {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, pageW, 112, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(19);
    doc.text(invoice.fromName || 'Your Business', marginX, 50);

    if (invoice.fromContact) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(225, 232, 235);
      doc.text(invoice.fromContact, marginX, 68);
    }

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('INVOICE', pageW - marginX, 50, { align: 'right' });
    doc.setFont('courier', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(225, 232, 235);
    doc.text(invoice.invoiceNumber || 'DRAFT', pageW - marginX, 69, { align: 'right' });

    y = 148;
  } else if (invoice.templateStyle === 'editorial') {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, pageW, 6, 'F');
    y = 58;

    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(invoice.fromName || 'Your Business', marginX, y);

    doc.setTextColor(ar, ag, ab);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('INVOICE', pageW - marginX, y, { align: 'right' });

    y += 18;
    doc.setTextColor(75, 85, 99);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    if (invoice.fromContact) {
      doc.text(invoice.fromContact, marginX, y);
    }
    doc.setFont('courier', 'normal');
    doc.setFontSize(10);
    doc.text(invoice.invoiceNumber || '—', pageW - marginX, y, { align: 'right' });

    y += 22;
    doc.setDrawColor(226, 229, 234);
    doc.setLineWidth(1);
    doc.line(marginX, y, pageW - marginX, y);
    y += 28;
  } else {
    // Minimal
    y = 58;
    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(invoice.fromName || 'Your Business', marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text(`Invoice  ${invoice.invoiceNumber || '—'}`, pageW - marginX, y, { align: 'right' });

    y += 18;
    doc.setDrawColor(17, 24, 39);
    doc.setLineWidth(0.75);
    doc.line(marginX, y, pageW - marginX, y);
    y += 28;
  }

  // Optional status stamp
  if (invoice.showStatusStamp) {
    const statusLabel = invoice.status.toUpperCase();
    const stampColor: [number, number, number] =
      invoice.status === 'paid'
        ? [21, 128, 61]
        : invoice.status === 'sent'
        ? [180, 83, 9]
        : [71, 85, 105];
    const stampBg: [number, number, number] =
      invoice.status === 'paid'
        ? [240, 253, 244]
        : invoice.status === 'sent'
        ? [255, 251, 235]
        : [248, 250, 252];

    doc.setFillColor(...stampBg);
    doc.setDrawColor(...stampColor);
    doc.setLineWidth(0.8);
    doc.roundedRect(marginX, y - 10, 56, 18, 2, 2, 'FD');
    doc.setTextColor(...stampColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(statusLabel, marginX + 28, y + 2, { align: 'center' });
    y += 24;
  }

  // Meta grid: Bill To (left) | Invoice Details (right) | From (middle)
  const col1X = marginX;
  const col2X = marginX + contentW * 0.42;
  const col3X = pageW - marginX;
  const metaStartY = y;

  // Bill To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text('BILL TO', col1X, y);
  y += 14;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(17, 24, 39);
  doc.text(invoice.clientName || 'Client Name', col1X, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  const clientLines = [
    invoice.clientCompany,
    invoice.clientEmail,
    invoice.clientPhone,
    ...(invoice.clientAddress ? invoice.clientAddress.split('\n') : []),
    invoice.clientTaxId ? `Tax ID: ${invoice.clientTaxId}` : '',
  ].filter(Boolean);
  for (const line of clientLines) {
    const wrapped = doc.splitTextToSize(line, contentW * 0.38);
    doc.text(wrapped, col1X, y);
    y += wrapped.length * 12.5;
  }

  // From
  let yFrom = metaStartY;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text('FROM', col2X, yFrom);
  yFrom += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  const fromLines = [
    invoice.fromName,
    invoice.fromEmail,
    invoice.fromPhone,
    ...(invoice.fromAddress ? invoice.fromAddress.split('\n') : []),
    invoice.fromTaxId ? `Tax ID: ${invoice.fromTaxId}` : '',
  ].filter(Boolean);
  for (const line of fromLines) {
    const wrapped = doc.splitTextToSize(line, contentW * 0.31);
    doc.text(wrapped, col2X, yFrom);
    yFrom += wrapped.length * 12.5;
  }

  // Right-aligned dates
  let yMeta = metaStartY;
  const metaRows: [string, string][] = [
    ['ISSUE DATE', formatShortDate(invoice.issueDate)],
    ['DUE DATE', formatShortDate(invoice.dueDate)],
  ];
  if (invoice.poNumber) {
    metaRows.push(['PO / REF', invoice.poNumber]);
  }
  metaRows.push(['AMOUNT DUE', pdfCurrency(totals.total, invoice.currency)]);

  for (const [label, val] of metaRows) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text(label, col3X, yMeta, { align: 'right' });
    yMeta += 12;
    doc.setFont(label === 'AMOUNT DUE' ? 'courier' : 'helvetica', label === 'AMOUNT DUE' ? 'bold' : 'normal');
    doc.setFontSize(label === 'AMOUNT DUE' ? 11.5 : 9.5);
    doc.setTextColor(label === 'AMOUNT DUE' ? ar : 17, label === 'AMOUNT DUE' ? ag : 24, label === 'AMOUNT DUE' ? ab : 39);
    doc.text(val, col3X, yMeta, { align: 'right' });
    yMeta += 18;
  }

  y = Math.max(y, yFrom, yMeta) + 28;

  // Line Items Table Header
  const descW = contentW * 0.52;
  const qtyX = marginX + descW + 50;
  const rateX = marginX + descW + 145;
  const amtX = pageW - marginX;

  doc.setFillColor(246, 247, 249);
  doc.rect(marginX, y - 14, contentW, 26, 'F');
  doc.setDrawColor(226, 229, 234);
  doc.setLineWidth(0.8);
  doc.line(marginX, y + 12, pageW - marginX, y + 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(75, 85, 99);
  doc.text('DESCRIPTION', marginX + 8, y + 2);
  doc.text('QTY', qtyX, y + 2, { align: 'right' });
  doc.text('RATE', rateX, y + 2, { align: 'right' });
  doc.text('AMOUNT', amtX - 8, y + 2, { align: 'right' });
  y += 28;

  // Table rows
  const items = invoice.items.length > 0 ? invoice.items : [];
  for (const item of items) {
    const descLines = doc.splitTextToSize(item.description || 'Untitled item', descW - 12);
    const detailLines = item.details ? doc.splitTextToSize(item.details, descW - 12) : [];
    const rowHeight = Math.max(24, descLines.length * 13 + detailLines.length * 11.5 + 12);

    // Page break if needed
    if (y + rowHeight > pageH - 140) {
      doc.addPage();
      y = 56;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 24, 39);
    doc.text(descLines, marginX + 8, y);

    if (detailLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      doc.text(detailLines, marginX + 8, y + descLines.length * 13);
    }

    const lineAmount = roundMoney((item.quantity || 0) * (item.rate || 0), decimals);
    const qtyLabel = item.unit ? `${item.quantity} ${item.unit}` : String(item.quantity);

    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81);
    doc.text(qtyLabel, qtyX, y, { align: 'right' });
    doc.text(pdfCurrency(item.rate || 0, invoice.currency), rateX, y, { align: 'right' });

    doc.setFont('courier', 'bold');
    doc.setTextColor(17, 24, 39);
    doc.text(pdfCurrency(lineAmount, invoice.currency), amtX - 8, y, { align: 'right' });

    y += rowHeight;
    doc.setDrawColor(238, 240, 243);
    doc.setLineWidth(0.6);
    doc.line(marginX, y - 8, pageW - marginX, y - 8);
  }

  y += 14;
  if (y > pageH - 180) {
    doc.addPage();
    y = 56;
  }

  // Totals Box (right-aligned)
  const totalsLeftX = pageW - marginX - 220;
  const totalsRightX = pageW - marginX - 8;

  const drawTotalRow = (label: string, value: string, color: [number, number, number] = [55, 65, 81]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(75, 85, 99);
    doc.text(label, totalsLeftX, y);
    doc.setFont('courier', 'normal');
    doc.setTextColor(...color);
    doc.text(value, totalsRightX, y, { align: 'right' });
    y += 18;
  };

  drawTotalRow('Subtotal', pdfCurrency(totals.subtotal, invoice.currency));

  if (totals.discountAmount > 0) {
    const discLabel =
      invoice.discountLabel ||
      (invoice.discountType === 'percent' ? `Discount (${invoice.discountValue}%)` : 'Discount');
    drawTotalRow(discLabel, `-${pdfCurrency(totals.discountAmount, invoice.currency)}`, [180, 83, 9]);
  }

  if (invoice.taxRate > 0) {
    const taxTitle = `${invoice.taxLabel || 'Tax'} (${invoice.taxRate}%)`;
    drawTotalRow(taxTitle, pdfCurrency(totals.taxAmount, invoice.currency));
  }

  y += 2;
  doc.setDrawColor(ar, ag, ab);
  doc.setLineWidth(1.5);
  doc.line(totalsLeftX - 4, y - 10, pageW - marginX, y - 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text('Total Due', totalsLeftX, y + 6);

  doc.setFont('courier', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(ar, ag, ab);
  doc.text(pdfCurrency(totals.total, invoice.currency), totalsRightX, y + 6, { align: 'right' });

  y += 42;

  // Payment details & Notes
  if (invoice.bankDetails || invoice.notes) {
    const colWidth = invoice.bankDetails && invoice.notes ? contentW * 0.46 : contentW;
    const footerStartY = y;

    if (y > pageH - 110) {
      doc.addPage();
      y = 56;
    }

    doc.setDrawColor(226, 229, 234);
    doc.setLineWidth(0.8);
    doc.line(marginX, footerStartY - 12, pageW - marginX, footerStartY - 12);

    if (invoice.bankDetails) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('PAYMENT DETAILS', marginX, footerStartY + 4);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(55, 65, 81);
      const bankWrapped = doc.splitTextToSize(invoice.bankDetails, colWidth);
      doc.text(bankWrapped, marginX, footerStartY + 18);
    }

    if (invoice.notes) {
      const notesX = invoice.bankDetails ? marginX + contentW * 0.54 : marginX;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('NOTES', notesX, footerStartY + 4);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(55, 65, 81);
      const notesWrapped = doc.splitTextToSize(invoice.notes, colWidth);
      doc.text(notesWrapped, notesX, footerStartY + 18);
    }
  }

  // Quiet footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(156, 163, 175);
  doc.text(
    `${invoice.invoiceNumber || 'Invoice'} · ${invoice.fromName || 'Freelance Invoice'}`,
    marginX,
    pageH - 28
  );
  doc.text(
    `Generated ${formatShortDate(invoice.issueDate)}`,
    pageW - marginX,
    pageH - 28,
    { align: 'right' }
  );

  const safeFilename = (invoice.invoiceNumber || 'invoice')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .toLowerCase();
  doc.save(`${safeFilename}.pdf`);
}
