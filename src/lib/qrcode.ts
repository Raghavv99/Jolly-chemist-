import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

export async function generateBrandedQrDataUrl(params: {
  targetUrl: string;
  pharmacyName: string;
  locationLine: string;
  isProvisional?: boolean;
}): Promise<string> {
  const { targetUrl, pharmacyName, locationLine, isProvisional = false } = params;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, targetUrl, {
    width: 720,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#064E3B',
      light: '#FFFFFF',
    },
  });

  // Draw crisp branded PNG card with Jolly Chemist header, QR, and CTA copy
  const out = document.createElement('canvas');
  out.width = 1080;
  out.height = 1360;
  const ctx = out.getContext('2d');
  if (!ctx) return qrCanvas.toDataURL('image/png');

  // Background
  ctx.fillStyle = '#FAFCFB';
  ctx.fillRect(0, 0, out.width, out.height);

  // Outer subtle hairline frame
  ctx.strokeStyle = '#DCE7E2';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, out.width - 96, out.height - 96);

  // Deep emerald top accent strip
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(48, 48, out.width - 96, 18);

  // Emblem mark (geometric arch + cross)
  const cx = out.width / 2;
  ctx.fillStyle = '#064E3B';
  ctx.beginPath();
  ctx.roundRect(cx - 44, 118, 88, 88, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 7, 138, 14, 48);
  ctx.fillRect(cx - 24, 155, 48, 14);

  // Brand wordmark
  ctx.fillStyle = '#064E3B';
  ctx.font = '700 54px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(pharmacyName, cx, 272);

  // Location subtitle
  ctx.fillStyle = '#45665B';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(locationLine, cx, 318);

  // White QR mat
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DCE7E2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(140, 368, 800, 800, 28);
  ctx.fill();
  ctx.stroke();

  // QR code
  ctx.drawImage(qrCanvas, 180, 408, 720, 720);

  // Mandatory call to action
  ctx.fillStyle = '#064E3B';
  ctx.font = '700 34px Manrope, sans-serif';
  ctx.fillText('Scan to View Pharmacy Information', cx, 1228);

  // URL line
  ctx.fillStyle = '#45665B';
  ctx.font = '400 22px "IBM Plex Mono", monospace';
  const truncatedUrl = targetUrl.length > 62 ? `${targetUrl.slice(0, 59)}...` : targetUrl;
  ctx.fillText(truncatedUrl, cx, 1268);

  if (isProvisional) {
    ctx.fillStyle = '#92400E';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PROTOTYPE PREVIEW — CONFIRM FINAL DOMAIN BEFORE PRINTING', cx, 1300);
  }

  return out.toDataURL('image/png');
}

export async function downloadQrPosterPdf(params: {
  targetUrl: string;
  pharmacyName: string;
  locationLine: string;
  addressLine: string;
  openingHours: string;
  isProvisional?: boolean;
}): Promise<void> {
  const { targetUrl, pharmacyName, locationLine, addressLine, openingHours, isProvisional } = params;
  const qrDataUrl = await QRCode.toDataURL(targetUrl, {
    width: 900,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark: '#064E3B', light: '#FFFFFF' },
  });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Subtle background
  doc.setFillColor(250, 252, 251);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Outer border
  doc.setDrawColor(220, 231, 226);
  doc.setLineWidth(0.6);
  doc.rect(14, 14, pageW - 28, pageH - 28);

  // Top emerald bar
  doc.setFillColor(6, 78, 59);
  doc.rect(14, 14, pageW - 28, 8, 'F');

  // Geometric mark
  const cx = pageW / 2;
  doc.setFillColor(6, 78, 59);
  doc.roundedRect(cx - 10, 32, 20, 20, 4, 4, 'F');
  doc.setFillColor(255, 255, 255);
  doc.rect(cx - 1.5, 36.5, 3, 11, 'F');
  doc.rect(cx - 5.5, 40.5, 11, 3, 'F');

  // Header
  doc.setTextColor(6, 78, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text(pharmacyName, cx, 66, { align: 'center' });

  doc.setTextColor(69, 102, 91);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(locationLine, cx, 74, { align: 'center' });

  // QR Container
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 231, 226);
  doc.setLineWidth(0.5);
  doc.roundedRect(cx - 60, 88, 120, 120, 4, 4, 'FD');
  doc.addImage(qrDataUrl, 'PNG', cx - 54, 94, 108, 108);

  // Mandatory text
  doc.setTextColor(6, 78, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Scan to View Pharmacy Information', cx, 226, { align: 'center' });

  doc.setTextColor(69, 102, 91);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text('Public access — no login required for medicine availability,', cx, 235, { align: 'center' });
  doc.text('pharmacist disclosure, and drug licence details.', cx, 241, { align: 'center' });

  // Footer info
  doc.setDrawColor(220, 231, 226);
  doc.line(30, 252, pageW - 30, 252);

  doc.setTextColor(18, 53, 43);
  doc.setFontSize(10);
  doc.text(addressLine, cx, 260, { align: 'center' });
  doc.text(openingHours, cx, 266, { align: 'center' });

  doc.setTextColor(69, 102, 91);
  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.text(targetUrl, cx, 273, { align: 'center' });

  if (isProvisional) {
    doc.setTextColor(146, 64, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('PROTOTYPE PREVIEW — VERIFY FINAL DOMAIN & DETAILS BEFORE COUNTER DISPLAY', cx, 280, {
      align: 'center',
    });
  }

  doc.save(`${pharmacyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-counter-qr-poster.pdf`);
}
