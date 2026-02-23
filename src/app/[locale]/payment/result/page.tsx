'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams, useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, XCircle, ShoppingBag } from 'lucide-react';

export default function PaymentResultPage() {
    const t = useTranslations();
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const searchParams = useSearchParams();
    const status = searchParams.get('status');
    const orderNumber = searchParams.get('order');
    const isSuccess = status === 'success';

    return (
        <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
            <div className="text-center max-w-md mx-auto">
                {isSuccess ? (
                    <>
                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-gold">
                            <CheckCircle size={40} className="text-emerald-400" />
                        </div>
                        <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--color-text)' }}>{t('checkout.orderConfirmed')}</h1>
                        <p className="mb-2" style={{ color: 'var(--color-text-muted)' }}>{t('checkout.paymentSuccess')}</p>
                        {orderNumber && (
                            <p className="font-mono text-lg mb-8" style={{ color: 'var(--color-gold)' }}>
                                {t('checkout.orderNumber')}: {orderNumber}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <XCircle size={40} className="text-red-400" />
                        </div>
                        <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--color-text)' }}>{t('checkout.paymentFailed')}</h1>
                        <p className="mb-8" style={{ color: 'var(--color-text-muted)' }}>
                            {locale === 'tr' ? 'Lütfen tekrar deneyin veya farklı bir kart kullanın.' : 'Please try again or use a different card.'}
                        </p>
                    </>
                )}
                <Link href={`/${locale}/products`} className="px-6 py-3 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all mx-auto" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                    <ShoppingBag size={16} />{t('cart.continueShopping')}
                </Link>
            </div>
        </div>
    );
}
