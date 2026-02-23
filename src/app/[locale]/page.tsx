'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Star, Shield, Truck } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import CategoryCard from '@/components/CategoryCard';
import Newsletter from '@/components/Newsletter';

export default function HomePage() {
    const t = useTranslations();
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [products, setProducts] = useState<any[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [categories, setCategories] = useState<any[]>([]);

    useEffect(() => {
        fetch('/api/products?featured=true&limit=6')
            .then((r) => r.json())
            .then((d) => setProducts(d.products || []))
            .catch(() => { });

        fetch('/api/categories')
            .then((r) => r.json())
            .then((d) => setCategories(Array.isArray(d) ? d.filter((c: { name?: unknown }) => c.name) : []))
            .catch(() => { });
    }, []);

    return (
        <div>
            {/* Hero */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, var(--color-bg), var(--color-bg-tertiary), var(--color-bg))' }} />
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: 'var(--color-gold-bg)' }} />
                    <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-3xl" style={{ backgroundColor: 'var(--color-gold-bg)' }} />
                    <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at center, transparent 0%, var(--color-bg) 70%)' }} />
                </div>

                {/* Decorative lines */}
                <div className="absolute top-0 left-1/2 w-[1px] h-32" style={{ background: 'linear-gradient(to bottom, transparent, var(--color-gold-bg))' }} />
                <div className="absolute bottom-0 left-1/2 w-[1px] h-32" style={{ background: 'linear-gradient(to top, transparent, var(--color-gold-bg))' }} />

                <div className="relative max-w-5xl mx-auto px-4 text-center z-10 pt-20">
                    <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 mb-8 animate-fade-in" style={{ backgroundColor: 'var(--color-gold-bg)', border: '1px solid var(--color-gold-bg-hover)' }}>
                        <Sparkles size={14} style={{ color: 'var(--color-gold)' }} />
                        <span className="text-sm tracking-wider" style={{ color: 'var(--color-gold)' }}>{t('hero.subtitle')}</span>
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-6 animate-fade-in-up" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('hero.title')}</span>
                    </h1>

                    <p className="text-lg md:text-xl max-w-2xl mx-auto mb-12 animate-fade-in leading-relaxed" style={{ color: 'var(--color-text-muted)', animationDelay: '0.2s' }}>
                        {t('hero.description')}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                        <Link
                            href={`/${locale}/products`}
                            className="group px-8 py-4 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center gap-3 transition-all duration-300 hover:opacity-90 hover:-translate-y-0.5"
                            style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)', boxShadow: '0 4px 20px var(--color-shadow-gold)' }}
                        >
                            {t('hero.cta')}
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href={`/${locale}/products`}
                            className="px-8 py-4 rounded-xl font-medium text-sm tracking-wider uppercase transition-all duration-300"
                            style={{ color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}
                        >
                            {t('hero.ctaSecondary')}
                        </Link>
                    </div>

                    {/* Trust badges */}
                    <div className="mt-20 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '0.6s' }}>
                        {[
                            { icon: Shield, label: locale === 'tr' ? 'Güvenli Ödeme' : 'Secure Payment' },
                            { icon: Truck, label: 'DHL Express' },
                            { icon: Star, label: locale === 'tr' ? 'Premium Kalite' : 'Premium Quality' },
                        ].map((badge) => (
                            <div key={badge.label} className="text-center">
                                <badge.icon size={24} className="mx-auto mb-2" style={{ color: 'var(--color-gold)' }} />
                                <p className="text-xs tracking-wider uppercase" style={{ color: 'var(--color-text-faint)' }}>
                                    {badge.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-24 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                            <span className="text-gold-gradient">{t('categories.title')}</span>
                        </h2>
                        <p style={{ color: 'var(--color-text-muted)' }}>{t('categories.subtitle')}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                        {categories.map((cat: { _id: string; name: { tr: string; en: string }; slug: string; image: string }) => (
                            <CategoryCard key={cat._id} category={cat} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-24 px-4" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-16">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                                <span className="text-gold-gradient">{t('featured.title')}</span>
                            </h2>
                            <p style={{ color: 'var(--color-text-muted)' }}>{t('featured.subtitle')}</p>
                        </div>
                        <Link
                            href={`/${locale}/products`}
                            className="text-sm tracking-wider uppercase flex items-center gap-2 transition-colors"
                            style={{ color: 'var(--color-gold)' }}
                        >
                            {t('common.viewAll')}
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product: { _id: string; name: { tr: string; en: string }; price: number; images: string[]; stock: number }) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                    {products.length === 0 && (
                        <div className="text-center py-20">
                            <Sparkles size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                            <p style={{ color: 'var(--color-text-faint)' }}>
                                {locale === 'tr' ? 'Ürünler yükleniyor veya henüz eklenmemiş...' : 'Loading products or none added yet...'}
                            </p>
                            <p className="text-sm mt-2" style={{ color: 'var(--color-text-faint)' }}>
                                {locale === 'tr' ? 'Veritabanını doldurmak için /api/seed adresine POST isteği gönderin.' : 'Send a POST request to /api/seed to populate the database.'}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Newsletter */}
            <Newsletter />
        </div>
    );
}
