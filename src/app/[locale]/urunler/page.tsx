'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Filter, SlidersHorizontal, Grid3X3, LayoutList, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc/client';
import { formatPrice } from '@/lib/utils';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';


// Types for API responses
interface CategoryItem {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  image?: string;
  parentId?: string;
}

interface ProductItem {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  price: number;
  isFeatured?: boolean;
  slotType?: string;
  image?: string;
}

interface MaterialItem {
  _id: string;
  code: string;
  name: string;
  color?: string;
  priceMultiplier: number;
}

export default function ProductsPage() {
  const { locale } = useParams<{ locale: string }>();
  const localeValue = locale === 'tr' || locale === 'en' || locale === 'fr' || locale === 'de' ? locale : 'tr';
  const t = useTranslations('products');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-asc' | 'price-desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [prevLocale, setPrevLocale] = useState(locale);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Reset filters when locale changes
  useEffect(() => {
    if (prevLocale !== locale) {
      setSelectedCategory(undefined);
      setSelectedMaterials([]);
      setPriceMin('');
      setPriceMax('');
      setPrevLocale(locale);
    }
  }, [locale, prevLocale]);

  const apiLocale = (locale === 'tr' || locale === 'en') ? locale as 'tr' | 'en' : 'tr';

  const { data: productsData, isLoading: productsLoading, isFetching } = trpc.products.getAll.useQuery({
    limit: 20,
    categoryId: selectedCategory,
    locale: apiLocale,
    sort: sortBy,
  }, {
    // Refetch when locale changes to ensure fresh data
    refetchOnMount: true,
    staleTime: 0,
  });

  const { data: categories } = trpc.categories.getAll.useQuery({
    locale: apiLocale,
  }, {
    refetchOnMount: true,
    staleTime: 0,
  });

  // Fetch materials from database with locale
  const { data: materials } = trpc.builder.getMaterials.useQuery({
    locale: apiLocale,
  }, {
    refetchOnMount: true,
    staleTime: 0,
  });

  const toggleMaterial = (mat: string) => {
    setSelectedMaterials(prev => 
      prev.includes(mat) ? prev.filter(m => m !== mat) : [...prev, mat]
    );
  };

  const activeFilterCount = (selectedCategory ? 1 : 0) + selectedMaterials.length + (priceMin || priceMax ? 1 : 0);

  const clearFilters = () => {
    setSelectedCategory(undefined);
    setSelectedMaterials([]);
    setPriceMin('');
    setPriceMax('');
  };

  // Client-side price filtering
  const filteredProducts = productsData?.products.filter((product: ProductItem) => {
    const min = priceMin ? parseFloat(priceMin) : 0;
    const max = priceMax ? parseFloat(priceMax) : Infinity;
    return product.price >= min && product.price <= max;
  });

  // Prevent hydration mismatch by not rendering interactive content until mounted
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-background-secondary">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background-secondary">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground mt-2 text-lg">{t('subtitle')}</p>
        </motion.div>

        {/* Enhanced Filters Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 space-y-4"
        >
          {/* Main Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-xl shadow-soft border border-border-subtle">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Filter Toggle Button */}
              <Button
                variant={showFilters ? 'gold' : 'outline'}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <Filter className="h-4 w-4" />
                {t('filter')}
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-gold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              {/* Category Chips */}
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => setSelectedCategory(undefined)}
                  className={`px-3 py-1.5 text-sm rounded-full transition-all ${
                    !selectedCategory
                      ? 'bg-gold text-white shadow-gold'  
                      : 'bg-background-secondary hover:bg-gold-subtle text-foreground-secondary hover:text-gold'
                  }`}
                >
                  {t('allCategories')}
                </button>
                {categories?.slice(0, 5).map((cat: CategoryItem) => (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat._id === selectedCategory ? undefined : cat._id)}
                    className={`px-3 py-1.5 text-sm rounded-full transition-all ${
                      selectedCategory === cat._id
                        ? 'bg-gold text-white shadow-gold'
                        : 'bg-background-secondary hover:bg-gold-subtle text-foreground-secondary hover:text-gold'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* View Mode & Sort */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 bg-background-secondary rounded-lg p-1">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon-sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon-sm"
                  onClick={() => setViewMode('list')}
                >
                  <LayoutList className="h-4 w-4" />
                </Button>
              </div>
              {/* Sort */}
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="border border-border-subtle rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-gold/20 focus:border-gold outline-none"
                >
                  <option value="newest">{t('newest')}</option>
                  <option value="oldest">{t('oldest')}</option>
                  <option value="price-asc">{t('priceLow')}</option>
                  <option value="price-desc">{t('priceHigh')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Expanded Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="p-6 bg-white rounded-xl shadow-soft border border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Category Filter (Mobile) */}
                  <div className="md:hidden">
                    <label className="block text-sm font-semibold text-foreground mb-3">{t('allCategories')}</label>
                    <select
                      value={selectedCategory || ''}
                      onChange={(e) => setSelectedCategory(e.target.value || undefined)}
                      className="w-full border border-border-subtle rounded-lg px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-gold/20 focus:border-gold outline-none"
                    >
                      <option value="">{t('allCategories')}</option>
                      {categories?.map((cat: CategoryItem) => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Material Filter */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-3">{t('material')}</label>
                    <div className="flex flex-wrap gap-2">
                      {materials?.map((mat: MaterialItem) => (
                        <button
                          key={mat._id}
                          onClick={() => toggleMaterial(mat.code)}
                          className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-all ${
                            selectedMaterials.includes(mat.code)
                              ? 'border-gold bg-gold-subtle text-gold font-medium shadow-sm'
                              : 'border-border-subtle hover:border-gold/50 text-foreground-secondary'
                          }`}
                        >
                          <span 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: mat.color || undefined }}
                          />
                          {mat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Range Filter */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-3">{t('priceRange')}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={priceMin}
                        onChange={(e) => setPriceMin(e.target.value)}
                        placeholder={t('minPrice')}
                        className="w-full border border-border-subtle rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-gold/20 focus:border-gold outline-none"
                      />
                      <span className="text-muted-foreground">–</span>
                      <input
                        type="number"
                        value={priceMax}
                        onChange={(e) => setPriceMax(e.target.value)}
                        placeholder={t('maxPrice')}
                        className="w-full border border-border-subtle rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-gold/20 focus:border-gold outline-none"
                      />
                    </div>
                  </div>

                  {/* Clear Filters */}
                  <div className="flex items-end">
                    {activeFilterCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-1">
                        <X className="h-3 w-3" />
                        {t('clearFilters')}
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Filter Tags */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">{filteredProducts?.length || 0} {t('results')}</span>
              {selectedMaterials.map(matCode => {
                const material = materials?.find((m: MaterialItem) => m.code === matCode);
                return (
                  <Badge key={matCode} variant="outline" className="gap-1 cursor-pointer hover:bg-red-50" onClick={() => toggleMaterial(matCode)}>
                    {material?.name || matCode}
                    <X className="h-3 w-3" />
                  </Badge>
                );
              })}
              {(priceMin || priceMax) && (
                <Badge variant="outline" className="gap-1 cursor-pointer hover:bg-red-50" onClick={() => { setPriceMin(''); setPriceMax(''); }}>
                  {priceMin || '0'} - {priceMax || '∞'} ₺
                  <X className="h-3 w-3" />
                </Badge>
              )}
            </div>
          )}
        </motion.div>

        {/* Products Grid */}
        {(productsLoading || isFetching) ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
          </div>
        ) : !filteredProducts?.length ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">{t('noProducts')}</p>
            {activeFilterCount > 0 && (
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                {t('clearFilters')}
              </Button>
            )}
          </motion.div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'
                : 'space-y-4'
            }
          >
            {filteredProducts.map((product: ProductItem, index: number) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="group overflow-hidden hover:shadow-elegant transition-all duration-300 border-border-subtle hover:border-gold/30">
                  <Link href={`/${localeValue}/urunler/${product.slug}`}>
                    <div className={viewMode === 'grid' ? '' : 'flex'}>
                      <div
                        className={`${
                          viewMode === 'grid' ? 'aspect-square' : 'w-32 h-32'
                        } bg-zinc-50 relative overflow-hidden`}
                      >
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes={viewMode === 'grid' ? '(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw' : '128px'}
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gold-subtle to-background-secondary flex items-center justify-center text-muted-foreground text-sm">
                            {product.name}
                          </div>
                        )}

                        {product.isFeatured && (
                          <Badge variant="gold" className="absolute top-2 left-2 shadow-sm">
                            <Sparkles className="h-3 w-3 mr-1" />
                            {t('featured')}
                          </Badge>
                        )}

                        {/* Quick action overlay */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-end justify-center p-3 opacity-0 group-hover:opacity-100">
                          <span className="bg-white/90 backdrop-blur-sm text-foreground text-xs font-medium px-3 py-1.5 rounded-full shadow-sm">
                            {t('viewDetails')}
                          </span>
                        </div>
                      </div>
                      <div className={viewMode === 'grid' ? 'p-4' : 'flex-1 p-4 flex flex-col justify-center'}>
                        <h3 className="font-medium group-hover:text-gold transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                        {product.slotType && product.slotType !== 'NONE' && (
                          <Badge variant="outline" className="mt-1.5 text-xs">
                            {product.slotType}
                          </Badge>
                        )}
                        <p className="text-gold font-semibold mt-2 text-lg">
                          {formatPrice(product.price, localeValue)}
                        </p>
                      </div>
                    </div>
                  </Link>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
