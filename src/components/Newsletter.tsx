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
        <section className="relative py-24 overflow-hidden" style={{ background: 'linear-gradient(90deg, var(--color-gold-bg), var(--color-bg), var(--color-gold-bg))' }}>
            <div className="relative max-w-2xl mx-auto px-4 text-center">
                <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: 'var(--color-text)' }}>
                    {t('title')}
                </h2>
                <p className="mb-8" style={{ color: 'var(--color-text-muted)' }}>{t('subtitle')}</p>

                <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('placeholder')}
                        required
                        className="flex-1 rounded-xl px-5 py-3.5 focus:outline-none transition-colors"
                        style={{
                            backgroundColor: 'var(--color-bg-input)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text)',
                        }}
                    />
                    <button
                        type="submit"
                        className="px-6 py-3.5 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:opacity-90"
                        style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}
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
