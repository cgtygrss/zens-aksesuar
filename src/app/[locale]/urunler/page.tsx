'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Filter, SlidersHorizontal, Grid3X3, LayoutList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc/client';
import { formatPrice } from '@/lib/utils';
import { useParams } from 'next/navigation';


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

export default function ProductsPage() {
  const { locale } = useParams<{ locale: string }>();
  const localeValue = locale === 'tr' || locale === 'en' ? locale : 'tr';
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-asc' | 'price-desc'>('newest');

  const { data: productsData, isLoading: productsLoading } = trpc.products.getAll.useQuery({
    limit: 20,
    categoryId: selectedCategory,
    locale: localeValue as 'tr' | 'en',
    sort: sortBy,
  });

  const { data: categories } = trpc.categories.getAll.useQuery({
    locale: localeValue as 'tr' | 'en',
  });



  const t = locale === 'tr' ? {
    title: 'Ürünler',
    subtitle: 'Tüm modüler takı parçalarımızı keşfedin',
    filter: 'Filtrele',
    sort: 'Sırala',
    newest: 'En Yeni',
    oldest: 'En Eski',
    priceLow: 'Fiyat: Düşükten Yükseğe',
    priceHigh: 'Fiyat: Yüksekten Düşüğe',
    allCategories: 'Tüm Kategoriler',
    noProducts: 'Ürün bulunamadı',
    loading: 'Yükleniyor...',
    addToCart: 'Sepete Ekle',
    viewDetails: 'Detayları Gör',
  } : {
    title: 'Products',
    subtitle: 'Discover all our modular jewelry parts',
    filter: 'Filter',
    sort: 'Sort',
    newest: 'Newest',
    oldest: 'Oldest',
    priceLow: 'Price: Low to High',
    priceHigh: 'Price: High to Low',
    allCategories: 'All Categories',
    noProducts: 'No products found',
    loading: 'Loading...',
    addToCart: 'Add to Cart',
    viewDetails: 'View Details',
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground mt-1">{t.subtitle}</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-4 bg-zinc-50 rounded-lg">
        <div className="flex items-center gap-4">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || undefined)}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="">{t.allCategories}</option>
              {categories?.map((cat: CategoryItem) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="newest">{t.newest}</option>
              <option value="oldest">{t.oldest}</option>
              <option value="price-asc">{t.priceLow}</option>
              <option value="price-desc">{t.priceHigh}</option>
            </select>
          </div>
        </div>

        {/* View Mode */}
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Products Grid */}
      {productsLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D4AF37]" />
        </div>
      ) : !productsData?.products.length ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">{t.noProducts}</p>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'
              : 'space-y-4'
          }
        >
          {productsData.products.map((product: ProductItem) => (
            <Card key={product._id} className="group overflow-hidden">
              <Link href={`/${localeValue}/urunler/${product.slug}`}>
                <div className={viewMode === 'grid' ? '' : 'flex'}>
                  <div
                    className={`${
                      viewMode === 'grid' ? 'aspect-square' : 'w-32 h-32'
                    } bg-zinc-100 relative overflow-hidden`}
                  >
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-zinc-200 to-zinc-100 flex items-center justify-center text-zinc-400 text-sm">
                        {product.name}
                      </div>
                    )}

                    {product.isFeatured && (
                      <Badge variant="gold" className="absolute top-2 left-2">
                        {localeValue === 'tr' ? 'Öne Çıkan' : 'Featured'}
                      </Badge>
                    )}
                  </div>
                  <div className={viewMode === 'grid' ? 'p-4' : 'flex-1 p-4'}>
                    <h3 className="font-medium group-hover:text-[#D4AF37] transition-colors line-clamp-2">
                      {product.name}
                    </h3>
                    {product.slotType && product.slotType !== 'NONE' && (
                      <Badge variant="outline" className="mt-1 text-xs">
                        {product.slotType}
                      </Badge>
                    )}
                    <p className="text-[#D4AF37] font-semibold mt-2">
                      {formatPrice(product.price, localeValue)}
                    </p>
                  </div>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
