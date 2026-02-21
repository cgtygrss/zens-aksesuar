import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ShoppingCart, User, Search, Menu } from 'lucide-react';

export default function Navbar() {
    const t = useTranslations('Common');

    return (
        <header className="sticky top-0 z-50 w-full border-b border-stone-800 bg-stone-950/80 backdrop-blur supports-[backdrop-filter]:bg-stone-950/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">

                {/* Mobile Menu Icon */}
                <div className="md:hidden">
                    <button className="p-2 text-stone-400 hover:text-stone-100">
                        <Menu className="h-6 w-6" />
                    </button>
                </div>

                {/* Logo */}
                <div className="flex justify-center md:justify-start flex-1 md:flex-none">
                    <Link href="/" className="font-extrabold text-xl tracking-widest uppercase text-white hover:text-stone-300 transition-colors">
                        Zens
                    </Link>
                </div>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-8 text-sm font-semibold uppercase tracking-wider text-stone-400">
                    <Link href="/products" className="hover:text-stone-100 transition-colors">
                        {t('products')}
                    </Link>
                    <Link href="/about" className="hover:text-stone-100 transition-colors">
                        About
                    </Link>
                </nav>

                {/* Utility Icons */}
                <div className="flex items-center gap-4 text-stone-400">
                    <button className="hidden md:block p-2 hover:text-stone-100 transition-colors" aria-label="Search">
                        <Search className="h-5 w-5" />
                    </button>
                    <Link href="/account" className="hidden md:block p-2 hover:text-stone-100 transition-colors">
                        <User className="h-5 w-5" />
                    </Link>
                    <Link href="/cart" className="p-2 hover:text-stone-100 transition-colors relative">
                        <ShoppingCart className="h-5 w-5" />
                        <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[9px] font-bold text-black border border-stone-950">
                            0
                        </span>
                    </Link>
                </div>
            </div>
        </header>
    );
}
