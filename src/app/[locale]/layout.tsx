import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';

const locales = ['tr', 'en', 'fr', 'de'];

export default async function LocaleLayout({
  children,
  params,
}: { children: React.ReactNode; params: { locale: string } }) {
  const { locale } = params;
  
  if (!locales.includes(locale)) {
    notFound();
  }

  let messages;
  try {
    messages = (await import(`../../../messages/${locale}.json`)).default;
  } catch {
    messages = (await import(`../../../messages/tr.json`)).default;
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div className="flex min-h-screen flex-col">
        <Header locale={locale} />
        <main className="flex-1 pt-18">{children}</main>
        <Footer locale={locale} />
      </div>
    </NextIntlClientProvider>
  );
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
