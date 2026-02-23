'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';

export default function ContactPage() {
    const t = useTranslations();
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try { await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); setSent(true); setForm({ name: '', email: '', message: '' }); setTimeout(() => setSent(false), 5000); } catch { }
        setLoading(false);
    };

    const inputStyle = { backgroundColor: 'var(--color-bg-input)', border: '1px solid var(--color-border)', color: 'var(--color-text)' };

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('contact.title')}</span>
                    </h1>
                    <p className="max-w-xl mx-auto" style={{ color: 'var(--color-text-muted)' }}>{t('contact.description')}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="space-y-6">
                        {[
                            { icon: Phone, label: t('contact.phone'), value: '+90 (212) 000 00 00' },
                            { icon: Mail, label: t('contact.emailLabel'), value: 'info@zensaksesuar.com' },
                            { icon: MapPin, label: t('contact.addressLabel'), value: 'İstanbul, Türkiye' },
                            { icon: Clock, label: t('contact.workingHours'), value: '09:00 - 18:00 (Pzt-Cum)' },
                        ].map((item) => (
                            <div key={item.label} className="rounded-2xl p-6 flex items-start gap-4" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--color-gold-bg)' }}>
                                    <item.icon size={18} style={{ color: 'var(--color-gold)' }} />
                                </div>
                                <div>
                                    <p className="text-xs tracking-wider uppercase mb-1" style={{ color: 'var(--color-text-muted)' }}>{item.label}</p>
                                    <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="rounded-2xl p-8 space-y-5" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <input placeholder={t('contact.name')} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-colors text-sm" style={inputStyle} />
                                <input placeholder={t('contact.email')} type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-colors text-sm" style={inputStyle} />
                            </div>
                            <textarea placeholder={t('contact.message')} value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} required rows={6} className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-colors text-sm resize-none" style={inputStyle} />
                            <button type="submit" disabled={loading} className="px-8 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center gap-2 transition-all duration-300 disabled:opacity-50" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                                {sent ? <CheckCircle size={18} /> : <Send size={18} />}
                                {sent ? t('contact.sent') : loading ? t('common.loading') : t('contact.send')}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
