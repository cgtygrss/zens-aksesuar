'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { UserPlus, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
    const t = useTranslations('auth');
    const params = useParams();
    const router = useRouter();
    const locale = (params.locale as string) || 'tr';
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (form.password !== form.confirmPassword) {
            setError(t('passwordMismatch'));
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
            });

            if (res.ok) {
                router.push(`/${locale}/login`);
            } else {
                const data = await res.json();
                setError(data.error || t('registerError'));
            }
        } catch {
            setError(t('registerError'));
        }
        setLoading(false);
    };

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm";

    return (
        <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('registerTitle')}</span>
                    </h1>
                </div>

                <form onSubmit={handleSubmit} className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5">
                    {error && (
                        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-xl">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('name')}</label>
                        <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required className={inputClass} />
                    </div>
                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('email')}</label>
                        <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required className={inputClass} />
                    </div>
                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('password')}</label>
                        <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required minLength={6} className={inputClass} />
                    </div>
                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('confirmPassword')}</label>
                        <input type="password" value={form.confirmPassword} onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))} required className={inputClass} />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                        <UserPlus size={18} />
                        {loading ? '...' : t('registerButton')}
                    </button>

                    <p className="text-center text-white/40 text-sm">
                        {t('hasAccount')}{' '}
                        <Link href={`/${locale}/login`} className="text-[#d4a574] hover:text-[#e8c49a] transition-colors font-medium">
                            {t('loginButton')}
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
