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
        try {
            await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            setSent(true);
            setForm({ name: '', email: '', message: '' });
            setTimeout(() => setSent(false), 5000);
        } catch { }
        setLoading(false);
    };

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('contact.title')}</span>
                    </h1>
                    <p className="text-white/40 max-w-xl mx-auto">{t('contact.description')}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        {[
                            { icon: Phone, label: t('contact.phone'), value: '+90 (212) 000 00 00' },
                            { icon: Mail, label: t('contact.emailLabel'), value: 'info@zensaksesuar.com' },
                            { icon: MapPin, label: t('contact.addressLabel'), value: 'İstanbul, Türkiye' },
                            { icon: Clock, label: t('contact.workingHours'), value: '09:00 - 18:00 (Pzt-Cum)' },
                        ].map((item) => (
                            <div key={item.label} className="bg-[#111] rounded-2xl p-6 border border-white/5 flex items-start gap-4">
                                <div className="w-10 h-10 bg-[#d4a574]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <item.icon size={18} className="text-[#d4a574]" />
                                </div>
                                <div>
                                    <p className="text-white/40 text-xs tracking-wider uppercase mb-1">{item.label}</p>
                                    <p className="text-white/80 text-sm">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <input
                                    placeholder={t('contact.name')}
                                    value={form.name}
                                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm"
                                />
                                <input
                                    placeholder={t('contact.email')}
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm"
                                />
                            </div>
                            <textarea
                                placeholder={t('contact.message')}
                                value={form.message}
                                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                                required
                                rows={6}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm resize-none"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-8 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center gap-2 transition-all duration-300 disabled:opacity-50"
                            >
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
