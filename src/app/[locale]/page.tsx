import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

export default function Home({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = useTranslations('Common');

  return (
    <main className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-24 text-center text-stone-200">
      <div className="max-w-3xl space-y-6">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-6 text-white uppercase tracking-widest">
          {t('title')}
        </h1>
        <p className="text-lg text-stone-400 max-w-xl mx-auto uppercase tracking-wide">
          {t('description')}
        </p>
        <div className="pt-8">
          <button className="bg-white text-black px-8 py-3 rounded-sm font-semibold hover:bg-stone-200 transition-colors uppercase text-sm tracking-wider">
            {t('products')}
          </button>
        </div>
      </div>
    </main>
  );
}
