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
                body: JSON.stringify({ countryCode: form.country, postalCode: form.postalCode, city: form.city }),
            }).then((r) => r.json()).then((d) => { setShippingRates(d); if (d.length > 0) setSelectedShipping(d[0].serviceCode); }).catch(() => { });
        }
    }, [step]);

    if (!mounted) return null;

    const shippingCost = shippingRates.find((r) => r.serviceCode === selectedShipping)?.totalPrice || 0;
    const total = getTotal() + shippingCost;
    const handleSet = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const orderRes = await fetch('/api/orders', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: items.map((i) => ({ product: i.productId, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
                    customer: { name: form.name, email: form.email, phone: form.phone, address: { addressLine: form.address, city: form.city, postalCode: form.postalCode, country: form.country } },
                    subtotal: getTotal(), shippingCost, totalAmount: total, shipping: { method: selectedShipping, cost: shippingCost },
                }),
            });
            const orderData = await orderRes.json();
            await fetch('/api/payment/initiate', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId: orderData.orderNumber, amount: total, cardNumber: form.cardNumber.replace(/\s/g, ''), cardExpiry: form.cardExpiry.replace('/', ''), cardCvv: form.cardCvv, cardHolderName: form.cardHolder }),
            });
            clearCart();
            router.push(`/${locale}/payment/result?status=success&order=${orderData.orderNumber}`);
        } catch { router.push(`/${locale}/payment/result?status=failed`); }
        setLoading(false);
    };

    const inputStyle = { backgroundColor: 'var(--color-bg-input)', border: '1px solid var(--color-border)', color: 'var(--color-text)' };
    const inputClass = "w-full rounded-xl px-4 py-3 focus:outline-none transition-colors text-sm";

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
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all`} style={step >= s ? { backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' } : { backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-faint)' }}>
                                {s}
                            </div>
                            <span className="text-xs tracking-wider uppercase hidden sm:block" style={{ color: step >= s ? 'var(--color-gold)' : 'var(--color-text-faint)' }}>
                                {s === 1 ? t('checkout.customerInfo') : s === 2 ? t('checkout.shippingInfo') : t('checkout.paymentInfo')}
                            </span>
                            {s < 3 && <div className="flex-1 h-[1px]" style={{ backgroundColor: step > s ? 'var(--color-gold)' : 'var(--color-border)' }} />}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        {step === 1 && (
                            <div className="rounded-2xl p-8 space-y-5 animate-fade-in" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('checkout.customerInfo')}</h2>
                                <input placeholder={t('checkout.name')} value={form.name} onChange={(e) => handleSet('name', e.target.value)} className={inputClass} style={inputStyle} />
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder={t('checkout.email')} type="email" value={form.email} onChange={(e) => handleSet('email', e.target.value)} className={inputClass} style={inputStyle} />
                                    <input placeholder={t('checkout.phone')} value={form.phone} onChange={(e) => handleSet('phone', e.target.value)} className={inputClass} style={inputStyle} />
                                </div>
                                <input placeholder={t('checkout.address')} value={form.address} onChange={(e) => handleSet('address', e.target.value)} className={inputClass} style={inputStyle} />
                                <div className="grid grid-cols-3 gap-4">
                                    <input placeholder={t('checkout.city')} value={form.city} onChange={(e) => handleSet('city', e.target.value)} className={inputClass} style={inputStyle} />
                                    <input placeholder={t('checkout.postalCode')} value={form.postalCode} onChange={(e) => handleSet('postalCode', e.target.value)} className={inputClass} style={inputStyle} />
                                    <input placeholder={t('checkout.country')} value={form.country} onChange={(e) => handleSet('country', e.target.value)} className={inputClass} style={inputStyle} />
                                </div>
                                <button onClick={() => setStep(2)} disabled={!form.name || !form.email || !form.phone || !form.address || !form.city} className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition-all disabled:opacity-50" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                                    {t('common.next')}
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="rounded-2xl p-8 space-y-5 animate-fade-in" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                <h2 className="text-lg font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                                    <Truck size={20} style={{ color: 'var(--color-gold)' }} />
                                    {t('checkout.shippingMethod')}
                                </h2>
                                {shippingRates.map((rate) => (
                                    <label key={rate.serviceCode} className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all" style={{ border: `1px solid ${selectedShipping === rate.serviceCode ? 'var(--color-gold)' : 'var(--color-border)'}`, backgroundColor: selectedShipping === rate.serviceCode ? 'var(--color-gold-bg)' : 'transparent' }}>
                                        <input type="radio" name="shipping" value={rate.serviceCode} checked={selectedShipping === rate.serviceCode} onChange={() => setSelectedShipping(rate.serviceCode)} className="accent-[#d4a574]" />
                                        <div className="flex-1">
                                            <p className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{rate.serviceName}</p>
                                            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{t('checkout.estimatedDelivery')}: {rate.estimatedDays} {t('checkout.days')}</p>
                                        </div>
                                        <span className="font-bold" style={{ color: 'var(--color-gold)' }}>₺{rate.totalPrice.toFixed(2)}</span>
                                    </label>
                                ))}
                                <div className="flex gap-3">
                                    <button onClick={() => setStep(1)} className="flex-1 py-3.5 rounded-xl font-bold text-sm transition-all" style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>{t('common.back')}</button>
                                    <button onClick={() => setStep(3)} className="flex-1 py-3.5 rounded-xl font-bold text-sm transition-all" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>{t('common.next')}</button>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="rounded-2xl p-8 space-y-5 animate-fade-in" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                <h2 className="text-lg font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                                    <Lock size={20} style={{ color: 'var(--color-gold)' }} />
                                    {t('checkout.securePayment')}
                                </h2>
                                <input placeholder={t('checkout.cardHolder')} value={form.cardHolder} onChange={(e) => handleSet('cardHolder', e.target.value)} className={inputClass} style={inputStyle} />
                                <input placeholder={t('checkout.cardNumber')} value={form.cardNumber} onChange={(e) => handleSet('cardNumber', e.target.value)} className={inputClass} style={inputStyle} maxLength={19} />
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder="MM/YY" value={form.cardExpiry} onChange={(e) => handleSet('cardExpiry', e.target.value)} className={inputClass} style={inputStyle} maxLength={5} />
                                    <input placeholder="CVV" value={form.cardCvv} onChange={(e) => handleSet('cardCvv', e.target.value)} className={inputClass} style={inputStyle} maxLength={4} type="password" />
                                </div>
                                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-faint)' }}>
                                    <Shield size={14} style={{ color: 'var(--color-gold)' }} />
                                    <span>{locale === 'tr' ? 'Albaraka 3D Secure ile güvenli ödeme' : 'Secure payment with Albaraka 3D Secure'}</span>
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={() => setStep(2)} className="flex-1 py-3.5 rounded-xl font-bold text-sm transition-all" style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>{t('common.back')}</button>
                                    <button onClick={handleSubmit} disabled={loading || !form.cardNumber || !form.cardExpiry || !form.cardCvv || !form.cardHolder} className="flex-1 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                                        <CreditCard size={18} />
                                        {loading ? t('checkout.processing') : t('checkout.placeOrder')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="rounded-2xl p-6 sticky top-28" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <h3 className="text-sm font-bold tracking-wider uppercase mb-6" style={{ color: 'var(--color-gold)' }}>{t('checkout.orderReview')}</h3>
                            <div className="space-y-3 mb-6">
                                {items.map((item) => (
                                    <div key={item.productId} className="flex justify-between text-sm">
                                        <span className="truncate mr-2" style={{ color: 'var(--color-text-muted)' }}>{item.name} x{item.quantity}</span>
                                        <span className="flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }}>₺{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-4 space-y-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: 'var(--color-text-muted)' }}>{t('common.subtotal')}</span>
                                    <span style={{ color: 'var(--color-text-secondary)' }}>₺{getTotal().toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: 'var(--color-text-muted)' }}>{t('common.shipping')}</span>
                                    <span style={{ color: 'var(--color-text-secondary)' }}>₺{shippingCost.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                                    <span style={{ color: 'var(--color-text)' }}>{t('common.total')}</span>
                                    <span style={{ color: 'var(--color-gold)' }}>₺{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
