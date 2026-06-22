import { formatPrice } from '../data/restaurants.js';

let fontsPromise = null;

async function loadFontBase64(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить шрифт: ${url}`);
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function ensureRobotoFonts(doc) {
  if (!fontsPromise) {
    fontsPromise = Promise.all([
      loadFontBase64('/fonts/Roboto-Regular.ttf'),
      loadFontBase64('/fonts/Roboto-Bold.ttf'),
    ]);
  }

  const [regular, bold] = await fontsPromise;
  doc.addFileToVFS('Roboto-Regular.ttf', regular);
  doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
  doc.addFileToVFS('Roboto-Bold.ttf', bold);
  doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
}

export async function generateReceiptPdf({
  orderId,
  order,
  total,
  restaurantName,
  isPickup,
}) {
  const { jsPDF } = await import('jspdf');
  const QRCode = (await import('qrcode')).default;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  await ensureRobotoFonts(doc);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 48;

  const paymentLabel = order?.payment === 'cash' ? 'Наличными' : 'Картой';
  const orderTypeLabel = isPickup ? 'Самовывоз' : 'Доставка';
  const issuedAt = new Date(order?.createdAt || Date.now()).toLocaleString('ru-RU');
  const receiptTotal = formatPrice(order?.total ?? total);
  const restaurant = order?.restaurantName || restaurantName || 'Ресторан';
  const address = order?.address || '—';
  const addressLabel = isPickup ? 'Адрес самовывоза' : 'Адрес доставки';

  doc.setFillColor(0, 179, 65);
  doc.rect(32, 30, pageWidth - 64, 52, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(18);
  doc.text('ЧЕК MARKET', 44, 62);
  doc.setFont('Roboto', 'normal');
  doc.setFontSize(10);
  doc.text('Электронный платёжный документ', 44, 76);
  y = 108;

  doc.setFont('Roboto', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(11);
  doc.text(`Заказ № ${orderId}`, 40, y);
  doc.text(`Дата: ${issuedAt}`, pageWidth - 40, y, { align: 'right' });
  y += 18;
  doc.text(`Ресторан: ${restaurant}`, 40, y);
  doc.text(`Оплата: ${paymentLabel}`, pageWidth - 40, y, { align: 'right' });
  y += 18;
  doc.text(`Способ получения: ${orderTypeLabel}`, 40, y);
  y += 18;
  const addressLines = doc.splitTextToSize(`${addressLabel}: ${address}`, pageWidth - 80);
  addressLines.forEach((line) => {
    doc.text(line, 40, y);
    y += 14;
  });
  y += 4;
  doc.setDrawColor(210, 210, 210);
  doc.line(40, y, pageWidth - 40, y);
  y += 18;

  doc.setFont('Roboto', 'bold');
  doc.text('Наименование', 40, y);
  doc.text('Кол-во', pageWidth - 170, y);
  doc.text('Сумма', pageWidth - 40, y, { align: 'right' });
  y += 10;
  doc.line(40, y, pageWidth - 40, y);
  y += 14;
  doc.setFont('Roboto', 'normal');
  doc.setFontSize(10);

  const lines = order?.items?.length
    ? order.items.map((item) => ({
        name: String(item.name || 'Блюдо'),
        qty: Number(item.qty) || 1,
        sum: formatPrice((Number(item.price) || 0) * (Number(item.qty) || 1)),
      }))
    : [{ name: 'Состав заказа недоступен', qty: '', sum: '—' }];

  lines.forEach((line) => {
    if (y > pageHeight - 120) {
      doc.addPage();
      y = 48;
    }
    const wrappedName = doc.splitTextToSize(line.name, pageWidth - 260);
    wrappedName.forEach((part, idx) => {
      if (y > pageHeight - 120) {
        doc.addPage();
        y = 48;
      }
      doc.text(part, 40, y);
      if (idx === 0) {
        if (line.qty !== '') doc.text(String(line.qty), pageWidth - 170, y);
        doc.text(line.sum, pageWidth - 40, y, { align: 'right' });
      }
      y += 13;
    });
    y += 2;
  });

  y += 8;
  doc.line(40, y, pageWidth - 40, y);
  y += 16;

  if (order?.promoCode) {
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(10);
    doc.text(`Промокод: ${order.promoCode}`, 40, y);
    y += 14;
    if (order.promoDiscount > 0) {
      doc.text(`Скидка: −${formatPrice(order.promoDiscount)}`, 40, y);
      y += 14;
    }
  }

  doc.setFont('Roboto', 'bold');
  doc.setFontSize(14);
  doc.text(`ИТОГО: ${receiptTotal}`, 40, y);
  y += 22;

  const qrPayload = JSON.stringify({
    заказ: orderId,
    дата: issuedAt,
    сумма: order?.total ?? total,
    ресторан: restaurant,
    оплата: paymentLabel,
    получение: orderTypeLabel,
  });
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 140,
    margin: 1,
    color: { dark: '#000000', light: '#FFFFFF' },
  });
  if (y > pageHeight - 170) {
    doc.addPage();
    y = 48;
  }
  doc.addImage(qrDataUrl, 'PNG', pageWidth - 170, y - 4, 120, 120);

  doc.setFont('Roboto', 'normal');
  doc.setFontSize(9);
  doc.text('Спасибо за заказ!', 40, y + 10);
  y += 14;
  doc.text('Отсканируйте QR-код для проверки данных чека.', 40, y + 10);

  doc.save(`chek-${orderId}.pdf`);
}
