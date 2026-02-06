'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, TrendingUp, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { trpc } from '@/lib/trpc/client';
import { formatPrice } from '@/lib/utils';

interface SearchResult {
  _id: string;
  name: string;
  slug: string;
  price: number;
  image?: string;
  slotType?: string;
}

export function SearchDialog() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const t = locale === 'tr'
    ? {
        placeholder: 'Ürün veya kategori ara...',
        recentSearches: 'Son Aramalar',
        popularSearches: 'Popüler Aramalar',
        noResults: 'Sonuç bulunamadı',
        clearHistory: 'Geçmişi Temizle',
        viewAll: 'Tüm sonuçları gör',
        searching: 'Aranıyor...',
      }
    : {
        placeholder: 'Search for products or categories...',
        recentSearches: 'Recent Searches',
        popularSearches: 'Popular Searches',
        noResults: 'No results found',
        clearHistory: 'Clear History',
        viewAll: 'View all results',
        searching: 'Searching...',
      };

  const popularSearches = locale === 'tr'
    ? ['Altın Kolye', 'Gümüş Bileklik', 'Rose Gold', 'Charm', 'Yüzük']
    : ['Gold Necklace', 'Silver Bracelet', 'Rose Gold', 'Charm', 'Ring'];

  const { data: searchResults, isLoading: isSearching } = trpc.products.getAll.useQuery(
    { search: query, limit: 6, locale: (locale as 'tr' | 'en') || 'tr' },
    { enabled: query.length >= 2 }
  );

  useEffect(() => {
    const saved = localStorage.getItem('zens-recent-searches');
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const saveSearch = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('zens-recent-searches', JSON.stringify(updated));
  };

  const handleSearch = (term: string) => {
    saveSearch(term);
    setIsOpen(false);
    setQuery('');
    router.push(`/${locale}/urunler?search=${encodeURIComponent(term)}`);
  };

  const handleProductClick = (slug: string) => {
    if (query) saveSearch(query);
    setIsOpen(false);
    setQuery('');
    router.push(`/${locale}/urunler/${slug}`);
  };

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem('zens-recent-searches');
  };

  return (
    <>
      {/* Search Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="hidden md:flex items-center gap-2 px-3 py-2 text-sm text-foreground-secondary hover:text-foreground rounded-lg hover:bg-background-secondary transition-all duration-200 group"
      >
        <Search className="h-4.5 w-4.5" />
        <span className="hidden lg:inline text-foreground-muted group-hover:text-foreground-secondary transition-colors">
          {t.placeholder.slice(0, 20)}...
        </span>
        <kbd className="hidden lg:inline-flex h-5 items-center gap-0.5 rounded border border-warm-stone/30 bg-background-secondary px-1.5 text-[10px] font-mono text-foreground-muted">
          ⌘K
        </kbd>
      </button>

      {/* Mobile trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden p-2 text-foreground-secondary hover:text-foreground rounded-lg"
      >
        <Search className="h-5 w-5" />
      </button>

      {/* Search Dialog Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              ref={dialogRef}
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-[10%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-[101] px-4"
            >
              <div className="bg-white rounded-2xl shadow-elevated overflow-hidden border border-warm-stone/20">
                {/* Search Input */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-warm-stone/10">
                  <Search className="h-5 w-5 text-foreground-muted flex-shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && query && handleSearch(query)}
                    placeholder={t.placeholder}
                    className="flex-1 text-base bg-transparent outline-none placeholder:text-foreground-muted"
                  />
                  {query && (
                    <button onClick={() => setQuery('')} className="p-1 hover:bg-background-secondary rounded-md">
                      <X className="h-4 w-4 text-foreground-muted" />
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-xs text-foreground-muted px-2 py-1 rounded-md border border-warm-stone/30 hover:bg-background-secondary"
                  >
                    ESC
                  </button>
                </div>

                {/* Results */}
                <div className="max-h-[60vh] overflow-y-auto">
                  {isSearching && query.length >= 2 ? (
                    <div className="flex items-center justify-center py-12 gap-3">
                      <Loader2 className="h-5 w-5 animate-spin text-gold" />
                      <span className="text-foreground-muted text-sm">{t.searching}</span>
                    </div>
                  ) : query.length >= 2 && searchResults?.products ? (
                    <div className="py-2">
                      {searchResults.products.length > 0 ? (
                        <>
                          {searchResults.products.map((product: SearchResult) => (
                            <button
                              key={product._id}
                              onClick={() => handleProductClick(product.slug)}
                              className="w-full flex items-center gap-4 px-5 py-3 hover:bg-background-secondary transition-colors text-left group"
                            >
                              <div className="w-12 h-12 rounded-lg bg-warm-cream flex-shrink-0 overflow-hidden">
                                {product.image ? (
                                  <Image
                                    src={product.image}
                                    alt={product.name}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Sparkles className="h-5 w-5 text-warm-stone" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm text-foreground group-hover:text-gold transition-colors truncate">
                                  {product.name}
                                </p>
                                <p className="text-sm text-gold font-semibold">
                                  {formatPrice(product.price, locale)}
                                </p>
                              </div>
                              <ArrowRight className="h-4 w-4 text-foreground-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          ))}
                          {searchResults.products.length >= 6 && (
                            <button
                              onClick={() => handleSearch(query)}
                              className="w-full px-5 py-3 text-sm text-gold font-medium hover:bg-gold-subtle transition-colors flex items-center justify-center gap-2"
                            >
                              {t.viewAll}
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="py-12 text-center">
                          <Search className="h-10 w-10 text-warm-stone mx-auto mb-3" />
                          <p className="text-foreground-muted text-sm">{t.noResults}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-4">
                      {/* Recent Searches */}
                      {recentSearches.length > 0 && (
                        <div className="mb-4">
                          <div className="flex items-center justify-between px-5 mb-2">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                              {t.recentSearches}
                            </h3>
                            <button
                              onClick={clearHistory}
                              className="text-xs text-foreground-muted hover:text-gold transition-colors"
                            >
                              {t.clearHistory}
                            </button>
                          </div>
                          {recentSearches.map((term) => (
                            <button
                              key={term}
                              onClick={() => handleSearch(term)}
                              className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-background-secondary transition-colors text-left group"
                            >
                              <Clock className="h-4 w-4 text-foreground-muted" />
                              <span className="text-sm text-foreground-secondary group-hover:text-foreground">
                                {term}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Popular Searches */}
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted px-5 mb-2">
                          {t.popularSearches}
                        </h3>
                        <div className="flex flex-wrap gap-2 px-5 pb-2">
                          {popularSearches.map((term) => (
                            <button
                              key={term}
                              onClick={() => handleSearch(term)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background-secondary hover:bg-gold-subtle hover:text-gold text-sm text-foreground-secondary transition-all duration-200"
                            >
                              <TrendingUp className="h-3 w-3" />
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
