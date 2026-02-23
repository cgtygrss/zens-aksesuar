'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CreditCard, Truck, Shield, Lock } from 'lucide-react';
import { useCartStore } from '@/store/cart';

export default function CheckoutPage() {
    const t = useTranslations();
    const params = useParams();
    const router = useRouter();
    const locale = (params.locale as string) || 'tr';
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [shippingRates, setShippingRates] = useState<{ serviceName: string; serviceCode: string; totalPrice: number; estimatedDays: number }[]>([]);
    const [selectedShipping, setSelectedShipping] = useState('');

    const items = useCartStore((s) => s.items);
    const getTotal = useCartStore((s) => s.getTotal);
    const clearCart = useCartStore((s) => s.clearCart);

    const [form, setForm] = useState({
        name: '', email: '', phone: '',
        address: '', city: '', postalCode: '', country: 'TR',
        cardNumber: '', cardExpiry: '', cardCvv: '', cardHolder: '',
    });

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (step === 2) {
            fetch('/api/shipping', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    countryCode: form.country,
                    postalCode: form.postalCode,
                    city: form.city,
                }),
            })
                .then((r) => r.json())
                .then((d) => {
                    setShippingRates(d);
                    if (d.length > 0) setSelectedShipping(d[0].serviceCode);
                })
                .catch(() => { });
        }
    }, [step]);

    if (!mounted) return null;

    const shippingCost = shippingRates.find((r) => r.serviceCode === selectedShipping)?.totalPrice || 0;
    const total = getTotal() + shippingCost;

    const handleSet = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            // Create order
            const orderRes = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: items.map((i) => ({
                        product: i.productId, name: i.name, price: i.price,
                        quantity: i.quantity, image: i.image,
                    })),
                    customer: {
                        name: form.name, email: form.email, phone: form.phone,
                        address: { addressLine: form.address, city: form.city, postalCode: form.postalCode, country: form.country },
                    },
                    subtotal: getTotal(),
                    shippingCost,
                    totalAmount: total,
                    shipping: { method: selectedShipping, cost: shippingCost },
                }),
            });
            const orderData = await orderRes.json();

            // Initiate payment
            const payRes = await fetch('/api/payment/initiate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId: orderData.orderNumber,
                    amount: total,
                    cardNumber: form.cardNumber.replace(/\s/g, ''),
                    cardExpiry: form.cardExpiry.replace('/', ''),
                    cardCvv: form.cardCvv,
                    cardHolderName: form.cardHolder,
                }),
            });
            const payData = await payRes.json();

            // In production, redirect to 3D Secure page
            // For now, simulate success
            clearCart();
            router.push(`/${locale}/payment/result?status=success&order=${orderData.orderNumber}`);
        } catch {
            router.push(`/${locale}/payment/result?status=failed`);
        }
        setLoading(false);
    };

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm";

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold mb-10" style={{ fontFamily: 'var(--font-playfair)' }}>
                    <span className="text-gold-gradient">{t('checkout.title')}</span>
                </h1>

                {/* Steps */}
                <div className="flex items-center gap-2 mb-12">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center gap-2 flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-[#d4a574] text-[#0a0a0a]' : 'bg-white/5 text-white/30'
                                }`}>
                                {s}
                            </div>
                            <span className={`text-xs tracking-wider uppercase hidden sm:block ${step >= s ? 'text-[#d4a574]' : 'text-white/30'}`}>
                                {s === 1 ? t('checkout.customerInfo') : s === 2 ? t('checkout.shippingInfo') : t('checkout.paymentInfo')}
                            </span>
                            {s < 3 && <div className={`flex-1 h-[1px] ${step > s ? 'bg-[#d4a574]' : 'bg-white/10'}`} />}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        {step === 1 && (
                            <div className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5 animate-fade-in">
                                <h2 className="text-lg font-bold text-white mb-2">{t('checkout.customerInfo')}</h2>
                                <input placeholder={t('checkout.name')} value={form.name} onChange={(e) => handleSet('name', e.target.value)} className={inputClass} />
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder={t('checkout.email')} type="email" value={form.email} onChange={(e) => handleSet('email', e.target.value)} className={inputClass} />
                                    <input placeholder={t('checkout.phone')} value={form.phone} onChange={(e) => handleSet('phone', e.target.value)} className={inputClass} />
                                </div>
                                <input placeholder={t('checkout.address')} value={form.address} onChange={(e) => handleSet('address', e.target.value)} className={inputClass} />
                                <div className="grid grid-cols-3 gap-4">
                                    <input placeholder={t('checkout.city')} value={form.city} onChange={(e) => handleSet('city', e.target.value)} className={inputClass} />
                                    <input placeholder={t('checkout.postalCode')} value={form.postalCode} onChange={(e) => handleSet('postalCode', e.target.value)} className={inputClass} />
                                    <input placeholder={t('checkout.country')} value={form.country} onChange={(e) => handleSet('country', e.target.value)} className={inputClass} />
                                </div>
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={!form.name || !form.email || !form.phone || !form.address || !form.city}
                                    className="w-full bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition-all disabled:opacity-50"
                                >
                                    {t('common.next')}
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5 animate-fade-in">
                                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                                    <Truck size={20} className="text-[#d4a574]" />
                                    {t('checkout.shippingMethod')}
                                </h2>
                                {shippingRates.map((rate) => (
                                    <label
                                        key={rate.serviceCode}
                                        className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${selectedShipping === rate.serviceCode ? 'border-[#d4a574] bg-[#d4a574]/5' : 'border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="shipping"
                                            value={rate.serviceCode}
                                            checked={selectedShipping === rate.serviceCode}
                                            onChange={() => setSelectedShipping(rate.serviceCode)}
                                            className="accent-[#d4a574]"
                                        />
                                        <div className="flex-1">
                                            <p className="text-white/90 font-medium text-sm">{rate.serviceName}</p>
                                            <p className="text-white/40 text-xs">{t('checkout.estimatedDelivery')}: {rate.estimatedDays} {t('checkout.days')}</p>
                                        </div>
                                        <span className="text-[#d4a574] font-bold">₺{rate.totalPrice.toFixed(2)}</span>
                                    </label>
                                ))}
                                <div className="flex gap-3">
                                    <button onClick={() => setStep(1)} className="flex-1 border border-white/10 text-white/60 py-3.5 rounded-xl font-bold text-sm transition-all hover:border-white/20">
                                        {t('common.back')}
                                    </button>
                                    <button onClick={() => setStep(3)} className="flex-1 bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 rounded-xl font-bold text-sm transition-all">
                                        {t('common.next')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5 animate-fade-in">
                                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                                    <Lock size={20} className="text-[#d4a574]" />
                                    {t('checkout.securePayment')}
                                </h2>
                                <input placeholder={t('checkout.cardHolder')} value={form.cardHolder} onChange={(e) => handleSet('cardHolder', e.target.value)} className={inputClass} />
                                <input placeholder={t('checkout.cardNumber')} value={form.cardNumber} onChange={(e) => handleSet('cardNumber', e.target.value)} className={inputClass} maxLength={19} />
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder="MM/YY" value={form.cardExpiry} onChange={(e) => handleSet('cardExpiry', e.target.value)} className={inputClass} maxLength={5} />
                                    <input placeholder="CVV" value={form.cardCvv} onChange={(e) => handleSet('cardCvv', e.target.value)} className={inputClass} maxLength={4} type="password" />
                                </div>
                                <div className="flex items-center gap-2 text-white/30 text-xs">
                                    <Shield size={14} className="text-[#d4a574]" />
                                    <span>{locale === 'tr' ? 'Albaraka 3D Secure ile güvenli ödeme' : 'Secure payment with Albaraka 3D Secure'}</span>
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={() => setStep(2)} className="flex-1 border border-white/10 text-white/60 py-3.5 rounded-xl font-bold text-sm transition-all hover:border-white/20">
                                        {t('common.back')}
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={loading || !form.cardNumber || !form.cardExpiry || !form.cardCvv || !form.cardHolder}
                                        className="flex-1 bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                                    >
                                        <CreditCard size={18} />
                                        {loading ? t('checkout.processing') : t('checkout.placeOrder')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#111] rounded-2xl p-6 border border-white/5 sticky top-28">
                            <h3 className="text-sm font-bold text-[#d4a574] tracking-wider uppercase mb-6">{t('checkout.orderReview')}</h3>
                            <div className="space-y-3 mb-6">
                                {items.map((item) => (
                                    <div key={item.productId} className="flex justify-between text-sm">
                                        <span className="text-white/60 truncate mr-2">{item.name} x{item.quantity}</span>
                                        <span className="text-white/80 flex-shrink-0">₺{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-white/5 pt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/40">{t('common.subtotal')}</span>
                                    <span className="text-white/80">₺{getTotal().toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/40">{t('common.shipping')}</span>
                                    <span className="text-white/80">₺{shippingCost.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-3 border-t border-white/5">
                                    <span className="text-white">{t('common.total')}</span>
                                    <span className="text-[#d4a574]">₺{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
