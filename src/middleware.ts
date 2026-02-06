import createMiddleware from 'next-intl/middleware';

const locales = ['tr', 'en', 'fr', 'de'];
const defaultLocale = 'tr';

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
