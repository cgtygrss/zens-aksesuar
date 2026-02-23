'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useParams } from 'next/navigation';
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
                        <h1 className="text-2xl font-bold text-white mb-3">{t('checkout.orderConfirmed')}</h1>
                        <p className="text-white/50 mb-2">{t('checkout.paymentSuccess')}</p>
                        {orderNumber && (
                            <p className="text-[#d4a574] font-mono text-lg mb-8">
                                {t('checkout.orderNumber')}: {orderNumber}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <XCircle size={40} className="text-red-400" />
                        </div>
                        <h1 className="text-2xl font-bold text-white mb-3">{t('checkout.paymentFailed')}</h1>
                        <p className="text-white/50 mb-8">
                            {locale === 'tr' ? 'Lütfen tekrar deneyin veya farklı bir kart kullanın.' : 'Please try again or use a different card.'}
                        </p>
                    </>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        href={`/${locale}/products`}
                        className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-6 py-3 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all"
                    >
                        <ShoppingBag size={16} />
                        {t('cart.continueShopping')}
                    </Link>
                </div>
            </div>
        </div>
    );
}
