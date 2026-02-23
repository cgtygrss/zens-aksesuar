'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Send, CheckCircle } from 'lucide-react';

export default function Newsletter() {
    const t = useTranslations('newsletter');
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubscribed(true);
        setEmail('');
        setTimeout(() => setSubscribed(false), 3000);
    };

    return (
        <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#d4a574]/10 via-[#0a0a0a] to-[#d4a574]/10" />
            <div className="absolute inset-0 bg-[url('/images/pattern.png')] opacity-5" />

            <div className="relative max-w-2xl mx-auto px-4 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                    {t('title')}
                </h2>
                <p className="text-white/50 mb-8">{t('subtitle')}</p>

                <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('placeholder')}
                        required
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors"
                    />
                    <button
                        type="submit"
                        className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-6 py-3.5 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:shadow-lg hover:shadow-[#d4a574]/20"
                    >
                        {subscribed ? <CheckCircle size={18} /> : <Send size={18} />}
                        <span className="hidden sm:inline">
                            {subscribed ? t('subscribed') : t('subscribe')}
                        </span>
                    </button>
                </form>
            </div>
        </section>
    );
}
