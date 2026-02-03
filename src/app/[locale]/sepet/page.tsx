'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';
import { useCartStore, CartItem } from '@/stores/cart';
import { trpc } from '@/lib/trpc/client';

export default function CartPage() {
  const { locale } = useParams<{ locale: string }>();
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponApplied, setCouponApplied] = useState<{
    code: string;
    discount: number;
    type: 'percentage' | 'fixed';
  } | null>(null);

  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    getSubtotal,
    getItemCount,
  } = useCartStore();

  const validateCoupon = trpc.cart.validateCoupon.useMutation();

  const t = locale === 'tr' ? {
    title: 'Sepetim',
    emptyCart: 'Sepetiniz boş',
    emptyCartDesc: 'Alışverişe başlamak için ürünlerimize göz atın.',
    continueShopping: 'Alışverişe Devam Et',
    product: 'Ürün',
    price: 'Fiyat',
    quantity: 'Adet',
    total: 'Toplam',
    remove: 'Kaldır',
    clearCart: 'Sepeti Temizle',
    orderSummary: 'Sipariş Özeti',
    subtotal: 'Ara Toplam',
    shipping: 'Kargo',
    shippingInfo: 'Adres girildikten sonra hesaplanacak',
    discount: 'İndirim',
    grandTotal: 'Genel Toplam',
    checkout: 'Ödemeye Geç',
    couponCode: 'Kupon Kodu',
    applyCoupon: 'Uygula',
    couponApplied: 'Kupon uygulandı',
    removeCoupon: 'Kaldır',
    invalidCoupon: 'Geçersiz kupon kodu',
    itemCount: 'ürün',
    bundle: 'Set',
    freeShipping: 'Ücretsiz kargo için',
    freeShippingReached: 'Ücretsiz kargo!',
    moreFor: 'daha harcayın',
  } : {
    title: 'My Cart',
    emptyCart: 'Your cart is empty',
    emptyCartDesc: 'Browse our products to start shopping.',
    continueShopping: 'Continue Shopping',
    product: 'Product',
    price: 'Price',
    quantity: 'Quantity',
    total: 'Total',
    remove: 'Remove',
    clearCart: 'Clear Cart',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    shippingInfo: 'Calculated after address entry',
    discount: 'Discount',
    grandTotal: 'Grand Total',
    checkout: 'Proceed to Checkout',
    couponCode: 'Coupon Code',
    applyCoupon: 'Apply',
    couponApplied: 'Coupon applied',
    removeCoupon: 'Remove',
    invalidCoupon: 'Invalid coupon code',
    itemCount: 'items',
    bundle: 'Bundle',
    freeShipping: 'Free shipping at',
    freeShippingReached: 'Free shipping!',
    moreFor: 'more for',
  };

  const FREE_SHIPPING_THRESHOLD = 500;
  const subtotal = getSubtotal();
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;
  
  const discountAmount = couponApplied 
    ? couponApplied.type === 'percentage' 
      ? subtotal * (couponApplied.discount / 100)
      : couponApplied.discount
    : 0;

  const grandTotal = subtotal - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      setCouponError(null);
      const result = await validateCoupon.mutateAsync({
        code: couponCode,
        cartTotal: subtotal,
      });

      if (result.valid && result.coupon) {
        setCouponApplied({
          code: result.coupon.code,
          discount: result.coupon.discountValue,
          type: result.coupon.type as 'percentage' | 'fixed',
        });
      } else {
        setCouponError(result.error || t.invalidCoupon);
      }
    } catch {
      setCouponError(t.invalidCoupon);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(null);
    setCouponCode('');
    setCouponError(null);
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-12 w-12 text-zinc-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">{t.emptyCart}</h1>
          <p className="text-muted-foreground mb-8">{t.emptyCartDesc}</p>
          <Button asChild variant="gold">
            <Link href={`/${locale}/urunler`}>{t.continueShopping}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <span className="text-muted-foreground">
          {getItemCount()} {t.itemCount}
        </span>
      </div>

      {/* Free Shipping Progress */}
      <div className="mb-8">
        {remainingForFreeShipping > 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-amber-800">
                {t.freeShipping} {formatPrice(FREE_SHIPPING_THRESHOLD, locale)}
              </span>
              <span className="text-sm font-medium text-amber-800">
                {formatPrice(remainingForFreeShipping, locale)} {t.moreFor}
              </span>
            </div>
            <div className="h-2 bg-amber-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <span className="text-green-800 font-medium">🎉 {t.freeShippingReached}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item: CartItem) => (
              <motion.div
                key={item.variantId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="bg-white border rounded-lg p-4"
              >
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="relative w-24 h-24 bg-zinc-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="h-8 w-8 text-zinc-400" />
                      </div>
                    )}
                    {item.isBundle && (
                      <Badge className="absolute top-1 left-1 text-xs">{t.bundle}</Badge>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/${locale}/urunler/${item.slug}`}
                      className="font-medium hover:text-[#D4AF37] line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      SKU: {item.sku}
                    </p>
                    <p className="text-lg font-semibold text-[#D4AF37] mt-2">
                      {formatPrice(item.price, locale)}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex flex-col items-end justify-between">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-red-500"
                      onClick={() => removeItem(item.variantId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center border rounded-lg">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-10 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <span className="font-semibold">
                      {formatPrice(item.price * item.quantity, locale)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Clear Cart Button */}
          <Button
            variant="outline"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={clearCart}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {t.clearCart}
          </Button>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>{t.orderSummary}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Coupon Input */}
              <div>
                {couponApplied ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        {couponApplied.code}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={handleRemoveCoupon}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        placeholder={t.couponCode}
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        onClick={handleApplyCoupon}
                        disabled={validateCoupon.isPending}
                      >
                        {t.applyCoupon}
                      </Button>
                    </div>
                    {couponError && (
                      <p className="text-sm text-red-600">{couponError}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t.subtotal}</span>
                  <span>{formatPrice(subtotal, locale)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t.shipping}</span>
                  <span className="text-sm text-muted-foreground">{t.shippingInfo}</span>
                </div>

                {couponApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>{t.discount}</span>
                    <span>-{formatPrice(discountAmount, locale)}</span>
                  </div>
                )}

                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>{t.grandTotal}</span>
                  <span className="text-[#D4AF37]">{formatPrice(grandTotal, locale)}</span>
                </div>
              </div>

              <Button asChild variant="gold" size="lg" className="w-full">
                <Link href={`/${locale}/odeme`}>
                  {t.checkout}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="w-full">
                <Link href={`/${locale}/urunler`}>{t.continueShopping}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
