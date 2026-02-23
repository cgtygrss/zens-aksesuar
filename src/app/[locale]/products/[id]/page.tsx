'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShoppingBag, Minus, Plus, ArrowLeft, Package, Ruler, Scale } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart';

export default function ProductDetailPage() {
    const t = useTranslations();
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const productId = params.id as string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [product, setProduct] = useState<any>(null);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);
    const addItem = useCartStore((s) => s.addItem);

    useEffect(() => {
        fetch(`/api/products/${productId}`)
            .then((r) => r.json())
            .then((d) => setProduct(d))
            .catch(() => { });
    }, [productId]);

    const handleAddToCart = () => {
        if (!product) return;
        for (let i = 0; i < quantity; i++) {
            addItem({
                productId: product._id,
                name: product.name[locale as 'tr' | 'en'] || product.name.tr,
                price: product.price,
                image: product.images?.[0] || '',
                stock: product.stock,
            });
        }
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    if (!product) {
        return (
            <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
                <div className="animate-pulse text-[#d4a574]">{t('common.loading')}</div>
            </div>
        );
    }

    const name = product.name[locale as 'tr' | 'en'] || product.name.tr;
    const description = product.description[locale as 'tr' | 'en'] || product.description.tr;
    const categoryName = product.category?.name?.[locale as 'tr' | 'en'] || '';

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Back */}
                <Link href={`/${locale}/products`} className="inline-flex items-center gap-2 text-white/40 hover:text-[#d4a574] transition-colors mb-8 text-sm">
                    <ArrowLeft size={16} />
                    {t('common.back')}
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Image */}
                    <div className="relative aspect-square bg-[#111] rounded-3xl overflow-hidden border border-white/5">
                        <div className="absolute inset-0 flex items-center justify-center text-[#d4a574]/10 text-9xl font-bold">
                            Z
                        </div>
                        {product.images?.[0] && (
                            <img src={product.images[0]} alt={name} className="w-full h-full object-cover" />
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex flex-col justify-center">
                        {categoryName && (
                            <span className="text-[#d4a574]/60 text-xs tracking-[0.2em] uppercase mb-3">
                                {categoryName}
                            </span>
                        )}

                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-playfair)' }}>
                            {name}
                        </h1>

                        <p className="text-white/50 leading-relaxed mb-8">{description}</p>

                        {/* Price */}
                        <div className="mb-8">
                            <span className="text-4xl font-bold text-[#d4a574]">₺{product.price.toFixed(2)}</span>
                        </div>

                        {/* Specs */}
                        <div className="grid grid-cols-3 gap-4 mb-8">
                            <div className="bg-[#111] rounded-xl p-4 border border-white/5 text-center">
                                <Package size={18} className="text-[#d4a574] mx-auto mb-2" />
                                <p className="text-white/30 text-xs uppercase tracking-wider mb-1">{t('product.sku')}</p>
                                <p className="text-white/80 text-sm font-medium">{product.sku}</p>
                            </div>
                            <div className="bg-[#111] rounded-xl p-4 border border-white/5 text-center">
                                <Scale size={18} className="text-[#d4a574] mx-auto mb-2" />
                                <p className="text-white/30 text-xs uppercase tracking-wider mb-1">{t('product.weight')}</p>
                                <p className="text-white/80 text-sm font-medium">{product.weight}g</p>
                            </div>
                            <div className="bg-[#111] rounded-xl p-4 border border-white/5 text-center">
                                <div className={`w-2 h-2 rounded-full mx-auto mb-2 ${product.stock > 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
                                <p className="text-white/30 text-xs uppercase tracking-wider mb-1">
                                    {locale === 'tr' ? 'Stok' : 'Stock'}
                                </p>
                                <p className="text-white/80 text-sm font-medium">{product.stock}</p>
                            </div>
                        </div>

                        {/* Quantity + Add to Cart */}
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center bg-[#111] rounded-xl border border-white/10 overflow-hidden">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="px-4 py-3 text-white/50 hover:text-[#d4a574] transition-colors"
                                >
                                    <Minus size={16} />
                                </button>
                                <span className="px-4 py-3 text-white font-medium min-w-[48px] text-center">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                    className="px-4 py-3 text-white/50 hover:text-[#d4a574] transition-colors"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className="flex-1 bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 px-6 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-3 transition-all duration-300 hover:shadow-lg hover:shadow-[#d4a574]/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ShoppingBag size={18} />
                                {added ? t('product.addedToCart') : product.stock === 0 ? t('common.outOfStock') : t('common.addToCart')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
