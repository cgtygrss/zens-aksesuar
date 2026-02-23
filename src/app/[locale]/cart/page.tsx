'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart';

export default function CartPage() {
    const t = useTranslations();
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const [mounted, setMounted] = useState(false);

    const items = useCartStore((s) => s.items);
    const removeItem = useCartStore((s) => s.removeItem);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const getTotal = useCartStore((s) => s.getTotal);

    useEffect(() => setMounted(true), []);

    if (!mounted) return null;

    if (items.length === 0) {
        return (
            <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <ShoppingBag size={64} className="text-[#d4a574]/20 mx-auto mb-6" />
                    <h1 className="text-2xl font-bold text-white mb-3">{t('cart.empty')}</h1>
                    <p className="text-white/40 mb-8">{t('cart.emptyDescription')}</p>
                    <Link
                        href={`/${locale}/products`}
                        className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-8 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition-all duration-300"
                    >
                        {t('cart.continueShopping')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>
                    <span className="text-gold-gradient">{t('cart.title')}</span>
                </h1>
                <p className="text-white/40 mb-10">{items.length} {t('cart.itemsInCart')}</p>

                <div className="space-y-4 mb-10">
                    {items.map((item) => (
                        <div key={item.productId} className="bg-[#111] rounded-2xl p-5 border border-white/5 flex items-center gap-5">
                            {/* Image */}
                            <div className="w-20 h-20 bg-[#1a1a1a] rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center">
                                {item.image ? (
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-[#d4a574]/20 text-2xl font-bold">Z</span>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <h3 className="text-white/90 font-medium text-sm truncate">{item.name}</h3>
                                <p className="text-[#d4a574] font-bold mt-1">₺{item.price.toFixed(2)}</p>
                            </div>

                            {/* Quantity */}
                            <div className="flex items-center bg-[#0a0a0a] rounded-xl border border-white/10">
                                <button
                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                    className="px-3 py-2 text-white/50 hover:text-[#d4a574] transition-colors"
                                >
                                    <Minus size={14} />
                                </button>
                                <span className="px-3 py-2 text-white text-sm font-medium">{item.quantity}</span>
                                <button
                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                    className="px-3 py-2 text-white/50 hover:text-[#d4a574] transition-colors"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>

                            {/* Line Total */}
                            <div className="text-right min-w-[80px]">
                                <p className="text-white font-bold text-sm">₺{(item.price * item.quantity).toFixed(2)}</p>
                            </div>

                            {/* Remove */}
                            <button
                                onClick={() => removeItem(item.productId)}
                                className="text-white/20 hover:text-red-400 transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Summary */}
                <div className="bg-[#111] rounded-2xl p-8 border border-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-white/50">{t('common.subtotal')}</span>
                        <span className="text-white font-bold text-xl">₺{getTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/5">
                        <span className="text-white/50">{t('common.shipping')}</span>
                        <span className="text-white/50 text-sm">{locale === 'tr' ? 'Ödeme adımında hesaplanacak' : 'Calculated at checkout'}</span>
                    </div>

                    <Link
                        href={`/${locale}/checkout`}
                        className="w-full bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-4 px-6 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-3 transition-all duration-300 hover:shadow-lg hover:shadow-[#d4a574]/20"
                    >
                        {t('cart.checkout')}
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
