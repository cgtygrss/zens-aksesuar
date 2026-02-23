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
                <div className="flex flex-col md:flex-row gap-4 mb-10 p-6 bg-[#111] rounded-2xl border border-white/5">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                            type="text"
                            placeholder={t('common.search')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm"
                        />
                    </div>

                    {/* Category Filter */}
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/70 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm appearance-none cursor-pointer"
                    >
                        <option value="">{t('product.allCategories')}</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id} className="bg-[#111]">
                                {cat.name[locale as 'tr' | 'en']}
                            </option>
                        ))}
                    </select>

                    {/* Sort */}
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/70 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm appearance-none cursor-pointer"
                    >
                        <option value="createdAt" className="bg-[#111]">{t('product.sortByNewest')}</option>
                        <option value="price" className="bg-[#111]">{t('product.sortByPrice')}</option>
                        <option value="name" className="bg-[#111]">{t('product.sortByName')}</option>
                    </select>
                </div>

                {/* Products Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-[#111] rounded-2xl overflow-hidden animate-pulse">
                                <div className="aspect-square bg-[#1a1a1a]" />
                                <div className="p-5 space-y-3">
                                    <div className="h-3 bg-[#1a1a1a] rounded w-1/3" />
                                    <div className="h-4 bg-[#1a1a1a] rounded w-2/3" />
                                    <div className="h-5 bg-[#1a1a1a] rounded w-1/4" />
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
                        <SlidersHorizontal size={48} className="text-[#d4a574]/30 mx-auto mb-4" />
                        <p className="text-white/40 text-lg">{t('product.noProducts')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
