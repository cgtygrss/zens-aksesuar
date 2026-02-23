import { getMessages } from 'next-intl/server';
import { Inter, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Providers } from '@/providers/Providers';
import '../globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
});

const playfair = Playfair_Display({
    subsets: ['latin'],
    variable: '--font-playfair',
});

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!routing.locales.includes(locale as any)) {
        notFound();
    }

    const messages = await getMessages();

    return (
        <html lang={locale} className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>{locale === 'tr' ? 'Zens Aksesuar | Takı Parçaları & Aksesuarlar' : 'Zens Aksesuar | Jewelry Parts & Accessories'}</title>
                <meta
                    name="description"
                    content={
                        locale === 'tr'
                            ? 'En kaliteli takı parçaları ve aksesuarları. Kayışlar, zincirler, charmlar ve daha fazlası.'
                            : 'Premium quality jewelry parts and accessories. Straps, chains, charms and more.'
                    }
                />
            </head>
            <body className="font-[family-name:var(--font-inter)] antialiased">
                <Providers messages={messages} locale={locale}>
                    <Header />
                    <main className="min-h-screen">{children}</main>
                    <Footer />
                </Providers>
            </body>
        </html>
    );
}
