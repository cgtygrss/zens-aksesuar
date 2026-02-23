'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, User, ChevronDown, Globe } from 'lucide-react';
import { useCartStore } from '@/store/cart';

export default function Header() {
    const t = useTranslations('common');
    const params = useParams();
    const pathname = usePathname();
    const locale = params.locale as string;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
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
                    ? 'bg-[#0a0a0a]/95 backdrop-blur-xl shadow-lg shadow-black/20 border-b border-[#d4a574]/10'
                    : 'bg-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link href={`/${locale}`} className="flex items-center group">
                        <span className="text-2xl font-bold tracking-wider">
                            <span className="text-[#d4a574] group-hover:text-[#e8c49a] transition-colors">ZENS</span>
                            <span className="text-white/90 ml-1 font-light">AKSESUAR</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-white/70 hover:text-[#d4a574] transition-all duration-300 text-sm tracking-widest uppercase font-medium relative group"
                            >
                                {link.label}
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#d4a574] transition-all duration-300 group-hover:w-full" />
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        {/* Language */}
                        <Link
                            href={switchLocalePath}
                            className="flex items-center gap-1.5 text-white/60 hover:text-[#d4a574] transition-colors text-sm"
                        >
                            <Globe size={16} />
                            <span className="uppercase">{altLocale}</span>
                        </Link>

                        {/* User */}
                        <Link
                            href={`/${locale}/login`}
                            className="text-white/60 hover:text-[#d4a574] transition-colors hidden md:flex items-center gap-1"
                        >
                            <User size={18} />
                        </Link>

                        {/* Cart */}
                        <Link
                            href={`/${locale}/cart`}
                            className="relative text-white/60 hover:text-[#d4a574] transition-colors"
                        >
                            <ShoppingBag size={20} />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-[#d4a574] text-[#0a0a0a] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Mobile menu */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden text-white/60 hover:text-[#d4a574] transition-colors"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {mobileMenuOpen && (
                    <div className="md:hidden pb-6 border-t border-white/5 mt-2 pt-4 animate-fade-in">
                        <nav className="flex flex-col gap-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-white/80 hover:text-[#d4a574] transition-colors text-sm tracking-wider uppercase py-2"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <Link
                                href={`/${locale}/login`}
                                onClick={() => setMobileMenuOpen(false)}
                                className="text-white/80 hover:text-[#d4a574] transition-colors text-sm tracking-wider uppercase py-2 flex items-center gap-2"
                            >
                                <User size={16} />
                                {t('login')}
                            </Link>
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
}
