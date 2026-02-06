import { NextRequest, NextResponse } from 'next/server';
import { sendContactFormEmail } from '@/lib/email/service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message, locale } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const emailSent = await sendContactFormEmail({
      name,
      email,
      phone,
      subject,
      message,
      locale,
    });

    return NextResponse.json({
      success: true,
      emailSent,
      message: emailSent ? 'Message sent successfully' : 'Message received but email sending failed',
    });
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
