'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShoppingBag, Minus, Plus, ArrowLeft, Package, Scale } from 'lucide-react';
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
                <div className="animate-pulse" style={{ color: 'var(--color-gold)' }}>{t('common.loading')}</div>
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
                <Link href={`/${locale}/products`} className="inline-flex items-center gap-2 transition-colors mb-8 text-sm" style={{ color: 'var(--color-text-muted)' }}>
                    <ArrowLeft size={16} />
                    {t('common.back')}
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Image */}
                    <div className="relative aspect-square rounded-3xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                        <div className="absolute inset-0 flex items-center justify-center text-9xl font-bold" style={{ color: 'var(--color-gold-bg)' }}>
                            Z
                        </div>
                        {product.images?.[0] && (
                            <img src={product.images[0]} alt={name} className="w-full h-full object-cover" />
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex flex-col justify-center">
                        {categoryName && (
                            <span className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: 'var(--color-text-faint)' }}>
                                {categoryName}
                            </span>
                        )}

                        <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--color-text)' }}>
                            {name}
                        </h1>

                        <p className="leading-relaxed mb-8" style={{ color: 'var(--color-text-muted)' }}>{description}</p>

                        {/* Price */}
                        <div className="mb-8">
                            <span className="text-4xl font-bold" style={{ color: 'var(--color-gold)' }}>₺{product.price.toFixed(2)}</span>
                        </div>

                        {/* Specs */}
                        <div className="grid grid-cols-3 gap-4 mb-8">
                            {[
                                { icon: Package, label: t('product.sku'), value: product.sku },
                                { icon: Scale, label: t('product.weight'), value: `${product.weight}g` },
                                { icon: null, label: locale === 'tr' ? 'Stok' : 'Stock', value: product.stock },
                            ].map((spec) => (
                                <div key={spec.label} className="rounded-xl p-4 text-center" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                    {spec.icon ? (
                                        <spec.icon size={18} className="mx-auto mb-2" style={{ color: 'var(--color-gold)' }} />
                                    ) : (
                                        <div className={`w-2 h-2 rounded-full mx-auto mb-2 ${product.stock > 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
                                    )}
                                    <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-faint)' }}>{spec.label}</p>
                                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>{spec.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Quantity + Add to Cart */}
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 transition-colors" style={{ color: 'var(--color-text-muted)' }}>
                                    <Minus size={16} />
                                </button>
                                <span className="px-4 py-3 font-medium min-w-[48px] text-center" style={{ color: 'var(--color-text)' }}>{quantity}</span>
                                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-4 py-3 transition-colors" style={{ color: 'var(--color-text-muted)' }}>
                                    <Plus size={16} />
                                </button>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className="flex-1 py-3.5 px-6 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-3 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}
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
