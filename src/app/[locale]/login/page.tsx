'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const t = useTranslations('auth');
    const params = useParams();
    const router = useRouter();
    const locale = (params.locale as string) || 'tr';
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const res = await signIn('credentials', {
            email,
            password,
            redirect: false,
        });

        if (res?.error) {
            setError(t('loginError'));
        } else {
            router.push(`/${locale}`);
            router.refresh();
        }
        setLoading(false);
    };

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm";

    return (
        <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('loginTitle')}</span>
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
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('email')}</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@example.com" className={inputClass} />
                    </div>
                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{t('password')}</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••" className={inputClass} />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                        <LogIn size={18} />
                        {loading ? '...' : t('loginButton')}
                    </button>

                    <p className="text-center text-white/40 text-sm">
                        {t('noAccount')}{' '}
                        <Link href={`/${locale}/register`} className="text-[#d4a574] hover:text-[#e8c49a] transition-colors font-medium">
                            {t('registerButton')}
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
