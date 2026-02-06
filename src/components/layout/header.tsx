'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag, User, Heart, Sparkles, Globe, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/cart';
import { SearchDialog } from '@/components/ui/search-dialog';
import { useTranslations } from 'next-intl';

const LOCALE_LABELS: Record<string, { label: string; flag: string }> = {
  tr: { label: 'Türkçe', flag: '🇹🇷' },
  en: { label: 'English', flag: '🇬🇧' },
  fr: { label: 'Français', flag: '🇫🇷' },
  de: { label: 'Deutsch', flag: '🇩🇪' },
};

interface HeaderProps {
  locale: string;
}

export function Header({ locale }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { getItemCount } = useCartStore();
  const itemCount = getItemCount();
  const t = useTranslations('nav');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close language dropdown on outside click
  useEffect(() => {
    if (!isLangOpen) return;
    const handleClick = () => setIsLangOpen(false);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [isLangOpen]);

  const switchLocale = (newLocale: string) => {
    const currentPath = pathname.replace(`/${locale}`, '');
    router.push(`/${newLocale}${currentPath || ''}`);
    setIsLangOpen(false);
  };

  const navigation = [
    { name: t('home'), href: `/${locale}` },
    { name: t('products'), href: `/${locale}/urunler` },
    { name: t('design'), href: `/${locale}/tasarla`, highlight: true },
    { name: t('about'), href: `/${locale}/hakkimizda` },
    { name: t('contact'), href: `/${locale}/iletisim` },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/90 backdrop-blur-md shadow-soft' 
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between">
          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center group">
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-foreground group-hover:text-gold transition-colors duration-300">ZEN</span>
              <span className="text-gold">S</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-250 rounded-lg ${
                  pathname === item.href 
                    ? 'text-gold' 
                    : item.highlight
                    ? 'text-gold hover:bg-gold-subtle'
                    : 'text-foreground-secondary hover:text-foreground hover:bg-background-secondary'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.highlight && <Sparkles className="w-3.5 h-3.5" />}
                  {item.name}
                </span>
                {pathname === item.href && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute bottom-0 left-4 right-4 h-0.5 bg-gold rounded-full"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-1">
            {/* Search Dialog */}
            <SearchDialog />

            {/* Language Switcher */}
            <div className="relative hidden md:block">
              <Button 
                variant="ghost" 
                size="icon-sm" 
                className="text-foreground-secondary hover:text-foreground gap-1"
                onClick={(e) => { e.stopPropagation(); setIsLangOpen(!isLangOpen); }}
              >
                <Globe className="h-4 w-4" />
                <span className="text-xs font-medium">{locale.toUpperCase()}</span>
                <ChevronDown className={`h-3 w-3 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
              </Button>
              <AnimatePresence>
                {isLangOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-border-subtle overflow-hidden z-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {Object.entries(LOCALE_LABELS).map(([code, { label, flag }]) => (
                      <button
                        key={code}
                        onClick={() => switchLocale(code)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                          code === locale
                            ? 'bg-gold-subtle text-gold font-medium'
                            : 'hover:bg-background-secondary text-foreground-secondary hover:text-foreground'
                        }`}
                      >
                        <span className="text-base">{flag}</span>
                        <span>{label}</span>
                        {code === locale && (
                          <span className="ml-auto text-gold">✓</span>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <Button 
              variant="ghost" 
              size="icon-sm" 
              asChild 
              className="hidden md:flex text-foreground-secondary hover:text-gold"
            >
              <Link href={`/${locale}/hesabim/favoriler`}>
                <Heart className="h-5 w-5" />
              </Link>
            </Button>

            <Button 
              variant="ghost" 
              size="icon-sm" 
              asChild
              className="text-foreground-secondary hover:text-foreground"
            >
              <Link href={`/${locale}/hesabim`}>
                <User className="h-5 w-5" />
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="icon-sm"
              className="relative text-foreground-secondary hover:text-gold"
              onClick={() => router.push(`/${locale}/sepet`)}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gold text-[10px] font-semibold text-white flex items-center justify-center shadow-gold"
                >
                  {itemCount > 9 ? '9+' : itemCount}
                </motion.span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon-sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="md:hidden bg-white border-t border-border-subtle overflow-hidden"
          >
            <nav className="container mx-auto px-4 py-4 space-y-1">
              {navigation.map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      pathname === item.href 
                        ? 'bg-gold-subtle text-gold' 
                        : item.highlight
                        ? 'text-gold hover:bg-gold-subtle'
                        : 'text-foreground-secondary hover:bg-background-secondary hover:text-foreground'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.highlight && <Sparkles className="w-4 h-4" />}
                    {item.name}
                  </Link>
                </motion.div>
              ))}

              {/* Mobile Language Switcher */}
              <div className="pt-3 mt-3 border-t border-border-subtle">
                <div className="px-4 py-2 text-xs font-semibold text-foreground-secondary uppercase tracking-wider">
                  {t('language')}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {Object.entries(LOCALE_LABELS).map(([code, { label, flag }]) => (
                    <button
                      key={code}
                      onClick={() => { switchLocale(code); setIsMenuOpen(false); }}
                      className={`flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg transition-colors ${
                        code === locale
                          ? 'bg-gold-subtle text-gold font-medium'
                          : 'text-foreground-secondary hover:bg-background-secondary'
                      }`}
                    >
                      <span>{flag}</span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
