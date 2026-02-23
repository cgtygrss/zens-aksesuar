'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, User, Globe } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useSession } from 'next-auth/react';
import ThemeToggle from './ThemeToggle';

export default function Header() {
    const t = useTranslations('common');
    const params = useParams();
    const pathname = usePathname();
    const locale = params.locale as string;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { data: session } = useSession();
    const [cartCount, setCartCount] = useState(0);

    const getItemCount = useCartStore((s) => s.getItemCount);

    useEffect(() => {
        setCartCount(getItemCount());
        const unsub = useCartStore.subscribe(() => {
            setCartCount(useCartStore.getState().getItemCount());
        });
        return unsub;
    }, [getItemCount]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const altLocale = locale === 'tr' ? 'en' : 'tr';
    const switchLocalePath = pathname.replace(`/${locale}`, `/${altLocale}`);

    const navLinks = [
        { href: `/${locale}`, label: t('home') },
        { href: `/${locale}/products`, label: t('products') },
        { href: `/${locale}/about`, label: t('about') },
        { href: `/${locale}/contact`, label: t('contact') },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
                ? 'glass shadow-lg'
                : 'bg-transparent'
                }`}
            style={scrolled ? { borderBottom: '1px solid var(--color-border)' } : {}}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link href={`/${locale}`} className="flex items-center group">
                        <span className="text-2xl font-bold tracking-wider">
                            <span style={{ color: 'var(--color-gold)' }} className="group-hover:opacity-80 transition-opacity">ZENS</span>
                            <span className="ml-1 font-light" style={{ color: 'var(--color-text-secondary)' }}>AKSESUAR</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="transition-all duration-300 text-sm tracking-widest uppercase font-medium relative group"
                                style={{ color: 'var(--color-text-muted)' }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-gold)')}
                                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-muted)')}
                            >
                                {link.label}
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] transition-all duration-300 group-hover:w-full" style={{ backgroundColor: 'var(--color-gold)' }} />
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        {/* Language */}
                        <Link
                            href={switchLocalePath}
                            className="flex items-center gap-1.5 transition-colors text-sm"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            <Globe size={16} />
                            <span className="uppercase">{altLocale}</span>
                        </Link>

                        <ThemeToggle />

                        {/* User / Profile */}
                        <Link
                            href={session ? `/${locale}/profile` : `/${locale}/login`}
                            className="transition-colors hidden md:flex items-center gap-1"
                            style={{ color: 'var(--color-text-muted)' }}
                            title={session ? t('profile') : t('login')}
                        >
                            <User size={18} />
                        </Link>

                        {/* Cart */}
                        <Link
                            href={`/${locale}/cart`}
                            className="relative transition-colors"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            <ShoppingBag size={20} />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Mobile menu */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden transition-colors"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {mobileMenuOpen && (
                    <div className="md:hidden pb-6 mt-2 pt-4 animate-fade-in" style={{ borderTop: '1px solid var(--color-border)' }}>
                        <nav className="flex flex-col gap-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="transition-colors text-sm tracking-wider uppercase py-2"
                                    style={{ color: 'var(--color-text-secondary)' }}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            {session ? (
                                <Link
                                    href={`/${locale}/profile`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="transition-colors text-sm tracking-wider uppercase py-2 flex items-center gap-2"
                                    style={{ color: 'var(--color-text-secondary)' }}
                                >
                                    <User size={16} />
                                    {t('profile')}
                                </Link>
                            ) : (
                                <Link
                                    href={`/${locale}/login`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="transition-colors text-sm tracking-wider uppercase py-2 flex items-center gap-2"
                                    style={{ color: 'var(--color-text-secondary)' }}
                                >
                                    <User size={16} />
                                    {t('login')}
                                </Link>
                            )}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
}
