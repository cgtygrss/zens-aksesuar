import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, Truck, Star, ChevronRight, Gem, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';

export default async function HomePage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  const t = await getTranslations('home');

  const features = [
    {
      icon: Sparkles,
      title: t('feature1Title'),
      description: t('feature1Desc'),
      gradient: 'from-amber-50 to-yellow-50',
    },
    {
      icon: Shield,
      title: t('feature2Title'),
      description: t('feature2Desc'),
      gradient: 'from-stone-50 to-warm-cream',
    },
    {
      icon: Truck,
      title: t('feature3Title'),
      description: t('feature3Desc'),
      gradient: 'from-emerald-50 to-green-50',
    },
  ];

  const products = [
    { id: 1, name: locale === 'tr' ? 'Altın Zincir Kolye' : locale === 'fr' ? 'Collier Chaîne Or' : locale === 'de' ? 'Goldkette Halskette' : 'Gold Chain Necklace', price: '₺599', rating: 4.9 },
    { id: 2, name: locale === 'tr' ? 'Gümüş Charm Bileklik' : locale === 'fr' ? 'Bracelet Charme Argent' : locale === 'de' ? 'Silber Charm Armband' : 'Silver Charm Bracelet', price: '₺449', rating: 4.8 },
    { id: 3, name: locale === 'tr' ? 'Rose Gold Küpe' : locale === 'fr' ? 'Boucles Rose Gold' : locale === 'de' ? 'Roségold Ohrringe' : 'Rose Gold Earrings', price: '₺349', rating: 4.9 },
    { id: 4, name: locale === 'tr' ? 'Karma Kolye Ucu' : locale === 'fr' ? 'Pendentif Mixte' : locale === 'de' ? 'Misch-Anhänger' : 'Mixed Pendant', price: '₺299', rating: 4.7 },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-hero">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,169,98,0.15)_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(201,169,98,0.1)_0%,transparent_50%)]" />
        </div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-fade-in-up">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="text-sm text-warm-sand">{t('trustBadge')}</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
                {t('heroTitle')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-gold">
                  {t('heroTitleHighlight')}
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-warm-sand mb-10 max-w-2xl mx-auto leading-relaxed">
                {t('heroSubtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="xl" asChild className="group">
                  <Link href={`/${locale}/tasarla`}>
                    {t('startDesigning')}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button size="xl" variant="dark-outline" asChild>
                  <Link href={`/${locale}/urunler`}>
                    {t('browseProducts')}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in">
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-warm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="bg-white rounded-2xl p-8 shadow-soft hover:shadow-elevated transition-all duration-300 h-full border border-transparent hover:border-gold/10">
                  <div className="w-14 h-14 rounded-xl bg-gold-subtle flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-7 w-7 text-gold" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-foreground-muted leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{t('featuredTitle')}</h2>
              <p className="text-foreground-muted">{t('featuredSubtitle')}</p>
            </div>
            <Button variant="secondary" asChild className="group">
              <Link href={`/${locale}/urunler`}>
                {t('viewAll')}
                <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
          
          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <div
                key={product.id}
                className="group animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Link href={`/${locale}/urunler/${product.id}`}>
                  <div className="relative aspect-square bg-warm-cream rounded-2xl mb-4 overflow-hidden shadow-soft group-hover:shadow-elevated transition-shadow duration-300">
                    {/* Placeholder with shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-br from-warm-sand/30 to-warm-cream flex items-center justify-center">
                      <Gem className="h-12 w-12 text-warm-stone/40 group-hover:text-gold/40 transition-colors duration-300" />
                    </div>
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/5 transition-colors duration-300" />
                    {/* Quick view button */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="bg-white/90 backdrop-blur-sm text-foreground text-sm font-medium px-4 py-2 rounded-full shadow-soft">
                        {t('view')}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                      <span className="text-xs text-foreground-muted">{product.rating}</span>
                    </div>
                    <h3 className="font-medium text-foreground group-hover:text-gold transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-gold font-semibold">{product.price}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-charcoal relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="animate-scale-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20 mb-6">
                <Crown className="w-4 h-4 text-gold" />
                <span className="text-sm text-gold-light">{t('newFeature')}</span>
              </div>
              
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">{t('ctaTitle')}</h2>
              <p className="text-warm-sand text-lg mb-10 max-w-xl mx-auto">{t('ctaSubtitle')}</p>
              
              <Button size="2xl" asChild className="group">
                <Link href={`/${locale}/tasarla`}>
                  {t('tryBuilder')}
                  <Sparkles className="ml-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
