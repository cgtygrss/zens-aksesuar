'use client';

import { useTranslations } from 'next-intl';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/ProductCard';

export default function ProductsPage() {
    const t = useTranslations();
    const params = useParams();
    const searchParams = useSearchParams();
    const locale = (params.locale as string) || 'tr';
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState<{ _id: string; name: { tr: string; en: string } }[]>([]);
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('createdAt');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/categories')
            .then((r) => r.json())
            .then((d) => setCategories(d || []))
            .catch(() => { });
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedCategory) params.set('category', selectedCategory);
        if (search) params.set('search', search);
        params.set('sort', sort);
        params.set('limit', '24');

        fetch(`/api/products?${params.toString()}`)
            .then((r) => r.json())
            .then((d) => {
                setProducts(d.products || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [selectedCategory, search, sort]);

    const inputStyle = {
        backgroundColor: 'var(--color-bg-input)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text)',
    };

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('common.products')}</span>
                    </h1>
                </div>

                {/* Filters Bar */}
                <div className="flex flex-col md:flex-row gap-4 mb-10 p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-faint)' }} />
                        <input
                            type="text"
                            placeholder={t('common.search')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl pl-11 pr-4 py-3 focus:outline-none transition-colors text-sm"
                            style={inputStyle}
                        />
                    </div>

                    {/* Category Filter */}
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="rounded-xl px-4 py-3 focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
                        style={inputStyle}
                    >
                        <option value="">{t('product.allCategories')}</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name[locale as 'tr' | 'en']}
                            </option>
                        ))}
                    </select>

                    {/* Sort */}
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        className="rounded-xl px-4 py-3 focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
                        style={inputStyle}
                    >
                        <option value="createdAt">{t('product.sortByNewest')}</option>
                        <option value="price">{t('product.sortByPrice')}</option>
                        <option value="name">{t('product.sortByName')}</option>
                    </select>
                </div>

                {/* Products Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="rounded-2xl overflow-hidden animate-pulse" style={{ backgroundColor: 'var(--color-bg-card)' }}>
                                <div className="aspect-square" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                                <div className="p-5 space-y-3">
                                    <div className="h-3 rounded w-1/3" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                                    <div className="h-4 rounded w-2/3" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                                    <div className="h-5 rounded w-1/4" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {products.map((product: { _id: string; name: { tr: string; en: string }; price: number; images: string[]; stock: number; category?: { name: { tr: string; en: string } } }) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <SlidersHorizontal size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <p className="text-lg" style={{ color: 'var(--color-text-muted)' }}>{t('product.noProducts')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
