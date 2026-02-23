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
                    <ShoppingBag size={64} className="mx-auto mb-6" style={{ color: 'var(--color-text-faint)' }} />
                    <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--color-text)' }}>{t('cart.empty')}</h1>
                    <p className="mb-8" style={{ color: 'var(--color-text-muted)' }}>{t('cart.emptyDescription')}</p>
                    <Link href={`/${locale}/products`} className="px-8 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition-all" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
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
                <p className="mb-10" style={{ color: 'var(--color-text-muted)' }}>{items.length} {t('cart.itemsInCart')}</p>

                <div className="space-y-4 mb-10">
                    {items.map((item) => (
                        <div key={item.productId} className="rounded-2xl p-5 flex items-center gap-5" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <div className="w-20 h-20 rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
                                {item.image ? (
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl font-bold" style={{ color: 'var(--color-text-faint)' }}>Z</span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-sm truncate" style={{ color: 'var(--color-text)' }}>{item.name}</h3>
                                <p className="font-bold mt-1" style={{ color: 'var(--color-gold)' }}>₺{item.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center rounded-xl" style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                                <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-3 py-2" style={{ color: 'var(--color-text-muted)' }}><Minus size={14} /></button>
                                <span className="px-3 py-2 text-sm font-medium" style={{ color: 'var(--color-text)' }}>{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-3 py-2" style={{ color: 'var(--color-text-muted)' }}><Plus size={14} /></button>
                            </div>
                            <div className="text-right min-w-[80px]">
                                <p className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>₺{(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                            <button onClick={() => removeItem(item.productId)} className="hover:text-red-400 transition-colors" style={{ color: 'var(--color-text-faint)' }}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl p-8" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                    <div className="flex items-center justify-between mb-4">
                        <span style={{ color: 'var(--color-text-muted)' }}>{t('common.subtotal')}</span>
                        <span className="font-bold text-xl" style={{ color: 'var(--color-text)' }}>₺{getTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between mb-6 pb-6" style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ color: 'var(--color-text-muted)' }}>{t('common.shipping')}</span>
                        <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{locale === 'tr' ? 'Ödeme adımında hesaplanacak' : 'Calculated at checkout'}</span>
                    </div>
                    <Link href={`/${locale}/checkout`} className="w-full py-4 px-6 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-3 transition-all duration-300" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                        {t('cart.checkout')}
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
