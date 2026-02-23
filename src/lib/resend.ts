import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || 'info@zensaksesuar.com';

interface OrderEmailData {
    customerName: string;
    customerEmail: string;
    orderId: string;
    items: { name: string; quantity: number; price: number }[];
    totalAmount: number;
    currency: string;
}

export async function sendOrderConfirmation(data: OrderEmailData) {
    const itemsHtml = data.items
        .map(
            (item) =>
                `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.price.toFixed(2)} ${data.currency}</td>
        </tr>`
        )
        .join('');

    const { error } = await resend.emails.send({
        from: `Zens Aksesuar <${fromEmail}>`,
        to: data.customerEmail,
        subject: `Sipariş Onayı - #${data.orderId}`,
        html: `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 40px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d4a574; font-size: 28px; margin: 0;">ZENS AKSESUAR</h1>
          <p style="color: #888; margin-top: 5px;">Sipariş Onayı</p>
        </div>
        <p>Merhaba ${data.customerName},</p>
        <p>Siparişiniz başarıyla alınmıştır. Sipariş detaylarınız aşağıdadır:</p>
        <p style="color: #d4a574; font-weight: bold;">Sipariş No: #${data.orderId}</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="border-bottom: 2px solid #d4a574;">
              <th style="padding: 8px; text-align: left; color: #d4a574;">Ürün</th>
              <th style="padding: 8px; text-align: center; color: #d4a574;">Adet</th>
              <th style="padding: 8px; text-align: right; color: #d4a574;">Fiyat</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #d4a574;">
          <p style="font-size: 20px; color: #d4a574; font-weight: bold;">Toplam: ${data.totalAmount.toFixed(2)} ${data.currency}</p>
        </div>
        <p style="margin-top: 30px; color: #888; font-size: 12px; text-align: center;">
          Zens Aksesuar | info@zensaksesuar.com
        </p>
      </div>
    `,
    });

    if (error) {
        console.error('Failed to send order confirmation email:', error);
        throw error;
    }
}

interface ContactEmailData {
    name: string;
    email: string;
    message: string;
}

export async function sendContactEmail(data: ContactEmailData) {
    const { error } = await resend.emails.send({
        from: `Zens Aksesuar Contact <${fromEmail}>`,
        to: fromEmail,
        replyTo: data.email,
        subject: `İletişim Formu - ${data.name}`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4a574;">Yeni İletişim Mesajı</h2>
        <p><strong>İsim:</strong> ${data.name}</p>
        <p><strong>E-posta:</strong> ${data.email}</p>
        <p><strong>Mesaj:</strong></p>
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
          ${data.message}
        </div>
      </div>
    `,
    });

    if (error) {
        console.error('Failed to send contact email:', error);
        throw error;
    }
}
