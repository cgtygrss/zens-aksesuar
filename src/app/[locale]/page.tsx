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
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetch('/api/products?featured=true&limit=6')
            .then((r) => r.json())
            .then((d) => setProducts(d.products || []))
            .catch(() => { });

        fetch('/api/categories')
            .then((r) => r.json())
            .then((d) => setCategories(d || []))
            .catch(() => { });
    }, []);

    return (
        <div>
            {/* Hero */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#111] to-[#0a0a0a]" />
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#d4a574]/5 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#d4a574]/3 rounded-full blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0a0a0a_70%)]" />
                </div>

                {/* Decorative lines */}
                <div className="absolute top-0 left-1/2 w-[1px] h-32 bg-gradient-to-b from-transparent to-[#d4a574]/20" />
                <div className="absolute bottom-0 left-1/2 w-[1px] h-32 bg-gradient-to-t from-transparent to-[#d4a574]/20" />

                <div className="relative max-w-5xl mx-auto px-4 text-center z-10 pt-20">
                    <div className="inline-flex items-center gap-2 bg-[#d4a574]/10 border border-[#d4a574]/20 rounded-full px-5 py-2 mb-8 animate-fade-in">
                        <Sparkles size={14} className="text-[#d4a574]" />
                        <span className="text-[#d4a574] text-sm tracking-wider">{t('hero.subtitle')}</span>
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-6 animate-fade-in-up" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('hero.title')}</span>
                    </h1>

                    <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-12 animate-fade-in leading-relaxed" style={{ animationDelay: '0.2s' }}>
                        {t('hero.description')}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                        <Link
                            href={`/${locale}/products`}
                            className="group bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-8 py-4 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center gap-3 transition-all duration-300 hover:shadow-xl hover:shadow-[#d4a574]/20 hover:-translate-y-0.5"
                        >
                            {t('hero.cta')}
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href={`/${locale}/products`}
                            className="text-white/60 hover:text-[#d4a574] px-8 py-4 rounded-xl font-medium text-sm tracking-wider uppercase border border-white/10 hover:border-[#d4a574]/30 transition-all duration-300"
                        >
                            {t('hero.ctaSecondary')}
                        </Link>
                    </div>

                    {/* Trust badges */}
                    <div className="mt-20 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '0.6s' }}>
                        <div className="text-center">
                            <Shield size={24} className="text-[#d4a574]/60 mx-auto mb-2" />
                            <p className="text-white/30 text-xs tracking-wider uppercase">
                                {locale === 'tr' ? 'Güvenli Ödeme' : 'Secure Payment'}
                            </p>
                        </div>
                        <div className="text-center">
                            <Truck size={24} className="text-[#d4a574]/60 mx-auto mb-2" />
                            <p className="text-white/30 text-xs tracking-wider uppercase">DHL Express</p>
                        </div>
                        <div className="text-center">
                            <Star size={24} className="text-[#d4a574]/60 mx-auto mb-2" />
                            <p className="text-white/30 text-xs tracking-wider uppercase">
                                {locale === 'tr' ? 'Premium Kalite' : 'Premium Quality'}
                            </p>
                        </div>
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
                        <p className="text-white/40">{t('categories.subtitle')}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                        {categories.map((cat: { _id: string; name: { tr: string; en: string }; slug: string; image: string }) => (
                            <CategoryCard key={cat._id} category={cat} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-24 px-4 bg-[#050505]">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-16">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                                <span className="text-gold-gradient">{t('featured.title')}</span>
                            </h2>
                            <p className="text-white/40">{t('featured.subtitle')}</p>
                        </div>
                        <Link
                            href={`/${locale}/products`}
                            className="text-[#d4a574] hover:text-[#e8c49a] text-sm tracking-wider uppercase flex items-center gap-2 transition-colors"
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
                            <Sparkles size={48} className="text-[#d4a574]/30 mx-auto mb-4" />
                            <p className="text-white/30">
                                {locale === 'tr' ? 'Ürünler yükleniyor veya henüz eklenmemiş...' : 'Loading products or none added yet...'}
                            </p>
                            <p className="text-white/20 text-sm mt-2">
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
