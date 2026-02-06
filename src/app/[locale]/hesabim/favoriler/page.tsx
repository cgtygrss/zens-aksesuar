'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Trash2, ShoppingBag, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { trpc } from '@/lib/trpc/client';
import { useCartStore } from '@/stores/cart';
import { useTranslations } from 'next-intl';

interface WishlistProduct {
  _id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  image?: string;
  sku: string;
}

interface WishlistItem {
  _id: string;
  productId: string;
  product?: WishlistProduct;
}

export default function WishlistPage() {
  const { locale } = useParams<{ locale: string }>();
  const { addItem, openCart } = useCartStore();
  const t = useTranslations('wishlist');

  const { data: wishlist, refetch, isLoading } = trpc.user.getWishlist.useQuery();
  const removeFromWishlist = trpc.user.removeFromWishlist.useMutation();

  const handleRemove = async (productId: string) => {
    try {
      await removeFromWishlist.mutateAsync({ productId });
      refetch();
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
    }
  };

  const handleAddToCart = (product: WishlistProduct) => {
    addItem({
      variantId: product._id,
      productId: product._id,
      slug: product.slug,
      name: product.name,
      sku: product.sku || 'DEFAULT',
      price: product.price,
      quantity: 1,
      image: product.image,
      isBundle: false,
    });
    openCart();
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="h-12 w-12 bg-gold-subtle rounded-full" />
            <div className="h-4 w-32 bg-zinc-200 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!wishlist?.items?.length) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-gold-subtle rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="h-8 w-8 text-gold/60" />
          </div>
          <h3 className="text-lg font-medium mb-4">{t('empty')}</h3>
          <Button asChild variant="gold">
            <Link href={`/${locale}/urunler`}>
              <Sparkles className="mr-2 h-4 w-4" />
              {t('browseProducts')}
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-gold" />
            {t('title')}
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {wishlist.items.map((item: WishlistItem) => {
          const product = item.product;
          if (!product) return null;

          return (
            <Card key={item._id} className="group overflow-hidden border-0 shadow-soft hover:shadow-elevated transition-shadow duration-300">
              <CardContent className="p-4">
                <Link href={`/${locale}/urunler/${product.slug}`}>
                  <div className="aspect-square bg-warm-cream rounded-xl overflow-hidden mb-4 relative">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="h-12 w-12 text-warm-stone/30" />
                      </div>
                    )}
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/5 transition-colors duration-300" />
                  </div>
                </Link>

                <Link
                  href={`/${locale}/urunler/${product.slug}`}
                  className="font-medium hover:text-gold transition-colors line-clamp-2"
                >
                  {product.name}
                </Link>

                <div className="flex items-center gap-2 mt-2">
                  <span className="text-lg font-bold text-gold">
                    {formatPrice(product.price, locale)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.compareAtPrice, locale)}
                    </span>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    variant="gold"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    {t('addToCart')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleRemove(product._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
