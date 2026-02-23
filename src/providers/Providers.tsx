'use client';

import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from './ThemeProvider';
import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';
import { ReactNode } from 'react';

interface ProvidersProps {
    children: ReactNode;
    messages: AbstractIntlMessages;
    locale: string;
}

export function Providers({ children, messages, locale }: ProvidersProps) {
    return (
        <NextIntlClientProvider messages={messages} locale={locale}>
            <SessionProvider>
                <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                    {children}
                </ThemeProvider>
            </SessionProvider>
        </NextIntlClientProvider>
    );
}
