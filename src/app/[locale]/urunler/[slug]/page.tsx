'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, ChevronLeft, ChevronRight, Loader2, Check, Sparkles } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc/client';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/stores/cart';
import { ShareDialog } from '@/components/ui/share-dialog';
import { useTranslations } from 'next-intl';

// Type interfaces for product data
interface ProductImage {
  _id: string;
  url: string;
}

interface ProductVariant {
  _id: string;
  sku?: string;
  nameTr?: string;
  price: number;
  stock?: number;
}

export default function ProductPage() {
  const { locale, slug } = useParams<{ locale: string; slug: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const slugValue = typeof slug === 'string' ? slug : '';
  const localeValue = (locale === 'tr' || locale === 'en') ? locale : 'tr';
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  
  const { addItem, openCart } = useCartStore();
  const t = useTranslations('productDetail');
  
  const addToWishlist = trpc.user.addToWishlist.useMutation();
  const removeFromWishlist = trpc.user.removeFromWishlist.useMutation();

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({
    slug: slugValue,
    locale: localeValue as 'tr' | 'en',
  });

  // Check if product is in wishlist
  const { data: wishlistStatus, refetch: refetchIsInWishlist } = trpc.user.isInWishlist.useQuery(
    { productId: product?._id || '' },
    { enabled: !!session && !!product?._id }
  );
  
  const isInWishlist = wishlistStatus?.isInWishlist;

  const handleToggleFavorite = async () => {
    if (!session) {
      router.push(`/${localeValue}/giris?callbackUrl=/${localeValue}/urunler/${slugValue}`);
      return;
    }
    
    if (!product?._id) return;
    
    setIsFavoriteLoading(true);
    try {
      if (isInWishlist) {
        await removeFromWishlist.mutateAsync({ productId: product._id });
      } else {
        await addToWishlist.mutateAsync({ productId: product._id });
      }
      refetchIsInWishlist();
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product || !product.variants?.[selectedVariantIndex]) return;
    
    const variant = product.variants[selectedVariantIndex];
    
    addItem({
      variantId: variant._id,
      productId: product._id,
      slug: product.slug,
      name: product.name,
      sku: variant.sku || product.slug.toUpperCase(),
      price: variant.price,
      quantity,
      image: product.images?.[0]?.url,
      isBundle: false,
    });
    
    setAddedToCart(true);
    setTimeout(() => {
      setAddedToCart(false);
      openCart();
    }, 1200);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-muted-foreground">{t('notFound')}</p>
          <Button asChild className="mt-4">
            <Link href={`/${localeValue}/urunler`}>{t('backToProducts')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const selectedVariant = product.variants?.[selectedVariantIndex];
  const displayPrice = selectedVariant?.price || product.price;
  const isInStock = selectedVariant ? (selectedVariant.stock ?? 0) > 0 : true;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        href={`/${localeValue}/urunler`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ChevronLeft className="h-4 w-4 mr-1" />
        {t('backToProducts')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-zinc-100 rounded-lg overflow-hidden relative">
            {product.images?.length ? (
              <Image
                src={product.images[selectedImageIndex]?.url || '/placeholder.jpg'}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                {product.name}
              </div>
            )}
            
            {/* Image Navigation */}
            {product.images && product.images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? product.images!.length - 1 : prev - 1
                    )
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === product.images!.length - 1 ? 0 : prev + 1
                    )
                  }
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
          
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img: ProductImage, idx: number) => (
                <button
                  key={img._id}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-md overflow-hidden flex-shrink-0 border-2 transition-colors ${
                    idx === selectedImageIndex
                      ? 'border-gold'
                      : 'border-transparent'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`${product.name} ${idx + 1}`}
                    width={80}
                    height={80}
                    className="object-cover w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {product.slotType !== 'NONE' && (
            <Badge variant="gold">{product.slotType}</Badge>
          )}
          
          <h1 className="text-3xl font-bold">{product.name}</h1>
          
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-gold">
              {formatPrice(displayPrice, localeValue)}
            </span>
          </div>

          <Badge variant={isInStock ? 'success' : 'destructive'}>
            {isInStock ? t('inStock') : t('outOfStock')}
          </Badge>

          {/* Variants */}
          {product.variants && product.variants.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('selectVariant')}</label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant: ProductVariant, idx: number) => (
                  <button
                    key={variant._id}
                    onClick={() => setSelectedVariantIndex(idx)}
                    className={`px-4 py-2 rounded-md border text-sm transition-colors ${
                      idx === selectedVariantIndex
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    {variant.nameTr || variant.sku}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('quantity')}</label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <motion.div className="flex-1">
              <Button
                size="lg"
                variant="gold"
                className="w-full relative overflow-hidden"
                onClick={handleAddToCart}
                disabled={!isInStock || addedToCart}
              >
                <AnimatePresence mode="wait">
                  {addedToCart ? (
                    <motion.span
                      key="success"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Check className="h-5 w-5" />
                      <Sparkles className="h-4 w-4" />
                      {t('addedToCart')}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="default"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <ShoppingBag className="h-5 w-5" />
                      {t('addToCart')}
                    </motion.span>
                  )}
                </AnimatePresence>
                {addedToCart && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0.6 }}
                    animate={{ scale: 3, opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0 bg-green-400 rounded-full"
                    style={{ originX: 0.5, originY: 0.5 }}
                  />
                )}
              </Button>
            </motion.div>
            <Button 
              variant="outline" 
              size="icon"
              onClick={handleToggleFavorite}
              disabled={isFavoriteLoading}
              className={isInWishlist ? 'text-red-500 border-red-500 hover:bg-red-50' : ''}
              title={isInWishlist ? t('removeFromWishlist') : t('addToWishlist')}
            >
              {isFavoriteLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
              )}
            </Button>
            <ShareDialog
              url={typeof window !== 'undefined' ? window.location.href : ''}
              title={product.name}
              description={product.description || product.shortDescription || ''}
            />
          </div>

          {/* Description */}
          <div className="pt-6 border-t">
            <h3 className="font-semibold mb-2">{t('description')}</h3>
            <p className="text-muted-foreground">
              {product.description || product.shortDescription}
            </p>
          </div>

          {/* Specifications */}
          <div className="pt-6 border-t">
            <h3 className="font-semibold mb-4">{t('specifications')}</h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t('sku')}</dt>
                <dd className="font-medium">{selectedVariant?.sku || product.slug.toUpperCase()}</dd>
              </div>
              {product.slotType && product.slotType !== 'NONE' && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Slot Type</dt>
                  <dd className="font-medium">{product.slotType}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
