"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            if (res.ok) {
                router.push('/auth/login');
            } else {
                const data = await res.json();
                setError(data.message || 'Something went wrong');
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-stone-900 border border-stone-800 p-8 rounded-sm shadow-2xl">
                <h1 className="text-2xl font-bold text-white uppercase tracking-widest text-center mb-8">
                    Create Account
                </h1>

                {error && (
                    <div className="bg-red-950/50 border border-red-900 text-red-200 p-3 mb-6 rounded-sm text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-stone-400 mb-2">Full Name</label>
                        <Input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-stone-400 mb-2">Email</label>
                        <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-stone-400 mb-2">Password</label>
                        <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    <Button type="submit" className="w-full mt-6" disabled={loading}>
                        {loading ? 'Creating...' : 'Register'}
                    </Button>
                </form>

                <div className="mt-8 text-center text-sm text-stone-500">
                    Already have an account?{' '}
                    <Link href="/auth/login" className="text-stone-300 hover:text-white underline underline-offset-4">
                        Sign in
                    </Link>
                </div>
            </div>
        </main>
    );
}
