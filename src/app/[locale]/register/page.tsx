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
        if (form.password !== form.confirmPassword) { setError(t('passwordMismatch')); return; }
        setLoading(true);
        try {
            const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name, email: form.email, password: form.password }) });
            if (res.ok) { router.push(`/${locale}/login`); } else { const data = await res.json(); setError(data.error || t('registerError')); }
        } catch { setError(t('registerError')); }
        setLoading(false);
    };

    const inputStyle = { backgroundColor: 'var(--color-bg-input)', border: '1px solid var(--color-border)', color: 'var(--color-text)' };

    return (
        <div className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('registerTitle')}</span>
                    </h1>
                </div>
                <form onSubmit={handleSubmit} className="rounded-2xl p-8 space-y-5" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                    {error && (
                        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-xl">
                            <AlertCircle size={16} />{error}
                        </div>
                    )}
                    {['name', 'email', 'password', 'confirmPassword'].map((field) => (
                        <div key={field}>
                            <label className="text-xs tracking-wider uppercase mb-2 block" style={{ color: 'var(--color-text-muted)' }}>{t(field)}</label>
                            <input
                                type={field.includes('password') || field.includes('Password') ? 'password' : field === 'email' ? 'email' : 'text'}
                                value={form[field as keyof typeof form]}
                                onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))}
                                required
                                minLength={field === 'password' ? 6 : undefined}
                                className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-colors text-sm"
                                style={inputStyle}
                            />
                        </div>
                    ))}
                    <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                        <UserPlus size={18} />{loading ? '...' : t('registerButton')}
                    </button>
                    <p className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                        {t('hasAccount')}{' '}
                        <Link href={`/${locale}/login`} className="font-medium transition-colors" style={{ color: 'var(--color-gold)' }}>{t('loginButton')}</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
