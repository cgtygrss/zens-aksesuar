import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

const FROM_EMAIL = process.env.SMTP_FROM || 'Zens Aksesuar <noreply@zensaksesuar.com>';

interface OrderItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingAddress: {
    street: string;
    city: string;
    district: string;
    postalCode: string;
    country: string;
  };
  locale?: string;
}

interface ContactEmailData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  locale?: string;
}

function getBaseTemplate(content: string, locale: string = 'tr'): string {
  return `
    <!DOCTYPE html>
    <html lang="${locale}">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FDFBF7; color: #1A1A1A; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; background: white; }
        .header { background: linear-gradient(135deg, #2C2C2C 0%, #1a1a2e 50%, #2C2C2C 100%); padding: 32px; text-align: center; }
        .header h1 { color: white; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
        .header h1 span { color: #C9A962; }
        .content { padding: 32px; }
        .footer { background: #2C2C2C; padding: 24px 32px; text-align: center; }
        .footer p { color: #D4C9B8; font-size: 12px; }
        .footer a { color: #C9A962; text-decoration: none; }
        .gold { color: #C9A962; }
        .btn { display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #D4BC7E, #C9A962, #B8964F); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; }
        .item-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #F5F0E8; }
        .divider { height: 1px; background: #F5F0E8; margin: 20px 0; }
        .info-box { background: #FDFBF7; border-radius: 12px; padding: 20px; margin: 16px 0; border: 1px solid #EDE6DB; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 8px 0; vertical-align: top; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>ZEN<span>S</span></h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Zens Aksesuar. ${locale === 'tr' ? 'Tüm hakları saklıdır.' : 'All rights reserved.'}</p>
          <p style="margin-top: 8px;"><a href="https://zensaksesuar.com">zensaksesuar.com</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function sendOrderConfirmationEmail(data: OrderEmailData): Promise<boolean> {
  const locale = data.locale || 'tr';
  const t = locale === 'tr' ? {
    subject: `Sipariş Onayı - #${data.orderNumber}`,
    greeting: `Merhaba ${data.customerName},`,
    thankYou: 'Siparişiniz başarıyla alındı. Teşekkür ederiz!',
    orderNumber: 'Sipariş Numarası',
    orderSummary: 'Sipariş Özeti',
    product: 'Ürün',
    qty: 'Adet',
    price: 'Fiyat',
    subtotal: 'Ara Toplam',
    shipping: 'Kargo',
    total: 'Toplam',
    shippingAddress: 'Teslimat Adresi',
    viewOrder: 'Siparişimi Görüntüle',
    note: 'Bu e-posta, siparişinizin onayı için otomatik olarak gönderilmiştir.',
  } : {
    subject: `Order Confirmation - #${data.orderNumber}`,
    greeting: `Hello ${data.customerName},`,
    thankYou: 'Your order has been successfully placed. Thank you!',
    orderNumber: 'Order Number',
    orderSummary: 'Order Summary',
    product: 'Product',
    qty: 'Qty',
    price: 'Price',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    shippingAddress: 'Shipping Address',
    viewOrder: 'View My Order',
    note: 'This email was sent automatically to confirm your order.',
  };

  const itemsHtml = data.items.map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #F5F0E8;">${item.name}</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #F5F0E8; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #F5F0E8; text-align: right; font-weight: 600;">₺${item.totalPrice.toFixed(2)}</td>
    </tr>
  `).join('');

  const content = `
    <h2 style="font-size: 22px; margin-bottom: 8px;">🎉 ${t.thankYou}</h2>
    <p style="color: #4A4A4A; margin-bottom: 24px;">${t.greeting}</p>

    <div class="info-box">
      <p style="font-size: 14px; color: #8A8A8A;">${t.orderNumber}</p>
      <p style="font-size: 20px; font-weight: 700; color: #C9A962;">#${data.orderNumber}</p>
    </div>

    <h3 style="font-size: 16px; margin-bottom: 12px;">${t.orderSummary}</h3>
    <table>
      <thead>
        <tr>
          <th style="text-align: left; padding: 8px 0; border-bottom: 2px solid #EDE6DB; font-size: 12px; text-transform: uppercase; color: #8A8A8A;">${t.product}</th>
          <th style="text-align: center; padding: 8px 0; border-bottom: 2px solid #EDE6DB; font-size: 12px; text-transform: uppercase; color: #8A8A8A;">${t.qty}</th>
          <th style="text-align: right; padding: 8px 0; border-bottom: 2px solid #EDE6DB; font-size: 12px; text-transform: uppercase; color: #8A8A8A;">${t.price}</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <div style="margin-top: 16px;">
      <table>
        <tr><td style="color: #8A8A8A;">${t.subtotal}</td><td style="text-align: right; font-weight: 600;">₺${data.subtotal.toFixed(2)}</td></tr>
        <tr><td style="color: #8A8A8A;">${t.shipping}</td><td style="text-align: right; font-weight: 600;">₺${data.shippingCost.toFixed(2)}</td></tr>
        <tr style="border-top: 2px solid #C9A962;"><td style="font-weight: 700; font-size: 18px; padding-top: 12px;">${t.total}</td><td style="text-align: right; font-weight: 700; font-size: 18px; color: #C9A962; padding-top: 12px;">₺${data.total.toFixed(2)}</td></tr>
      </table>
    </div>

    <div class="info-box" style="margin-top: 24px;">
      <h4 style="font-size: 14px; color: #8A8A8A; margin-bottom: 8px;">📍 ${t.shippingAddress}</h4>
      <p style="font-size: 14px;">${data.shippingAddress.street}<br>${data.shippingAddress.district}, ${data.shippingAddress.city} ${data.shippingAddress.postalCode}</p>
    </div>

    <div style="text-align: center; margin-top: 28px;">
      <a href="https://zensaksesuar.com/${locale}/hesabim/siparisler" class="btn">${t.viewOrder}</a>
    </div>

    <p style="text-align: center; margin-top: 24px; font-size: 12px; color: #8A8A8A;">${t.note}</p>
  `;

  try {
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: data.customerEmail,
      subject: t.subject,
      html: getBaseTemplate(content, locale),
    });
    return true;
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
    return false;
  }
}

export async function sendContactFormEmail(data: ContactEmailData): Promise<boolean> {
  const locale = data.locale || 'tr';
  const t = locale === 'tr' ? {
    subject: `İletişim Formu: ${data.subject}`,
    autoReplySubject: 'Mesajınızı aldık - Zens Aksesuar',
    autoReplyGreeting: `Merhaba ${data.name},`,
    autoReplyText: 'Mesajınızı aldık. En kısa sürede size dönüş yapacağız.',
    autoReplyNote: 'Bu otomatik bir yanıttır. Lütfen bu e-postayı yanıtlamayın.',
    teamGreeting: 'Yeni iletişim formu mesajı:',
  } : {
    subject: `Contact Form: ${data.subject}`,
    autoReplySubject: 'We received your message - Zens Aksesuar',
    autoReplyGreeting: `Hello ${data.name},`,
    autoReplyText: 'We received your message and will get back to you as soon as possible.',
    autoReplyNote: 'This is an automated response. Please do not reply to this email.',
    teamGreeting: 'New contact form message:',
  };

  // Send notification to team
  const teamContent = `
    <h2 style="font-size: 20px; margin-bottom: 16px;">📬 ${t.teamGreeting}</h2>
    <div class="info-box">
      <table>
        <tr><td style="font-weight: 600; width: 100px; color: #8A8A8A;">Name:</td><td>${data.name}</td></tr>
        <tr><td style="font-weight: 600; color: #8A8A8A;">Email:</td><td><a href="mailto:${data.email}" style="color: #C9A962;">${data.email}</a></td></tr>
        ${data.phone ? `<tr><td style="font-weight: 600; color: #8A8A8A;">Phone:</td><td>${data.phone}</td></tr>` : ''}
        <tr><td style="font-weight: 600; color: #8A8A8A;">Subject:</td><td>${data.subject}</td></tr>
      </table>
    </div>
    <div style="margin-top: 16px; padding: 16px; background: #F5F0E8; border-radius: 8px;">
      <p style="white-space: pre-wrap;">${data.message}</p>
    </div>
  `;

  // Auto-reply to customer
  const customerContent = `
    <h2 style="font-size: 22px; margin-bottom: 8px;">✉️ ${t.autoReplyText}</h2>
    <p style="color: #4A4A4A; margin-bottom: 24px;">${t.autoReplyGreeting}</p>
    <div class="info-box">
      <p style="font-size: 14px; color: #4A4A4A;">${t.autoReplyText}</p>
    </div>
    <p style="text-align: center; margin-top: 24px; font-size: 12px; color: #8A8A8A;">${t.autoReplyNote}</p>
  `;

  try {
    // Send to team
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: process.env.CONTACT_EMAIL || 'info@zensaksesuar.com',
      replyTo: data.email,
      subject: t.subject,
      html: getBaseTemplate(teamContent, locale),
    });

    // Auto-reply to customer
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: data.email,
      subject: t.autoReplySubject,
      html: getBaseTemplate(customerContent, locale),
    });

    return true;
  } catch (error) {
    console.error('Failed to send contact form email:', error);
    return false;
  }
}
