'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ChevronLeft, Package, MapPin, CreditCard, Truck,
  Check, Circle, AlertCircle, ShoppingBag, Copy
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice, formatDate } from '@/lib/utils';
import { trpc } from '@/lib/trpc/client';
import { useState } from 'react';

interface OrderItem {
  _id: string;
  name?: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image?: string;
}

export default function OrderDetailPage() {
  const { locale, orderId } = useParams<{ locale: string; orderId: string }>();
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);

  const { data: order, isLoading } = trpc.orders.getById.useQuery({
    orderId: orderId,
  });

  const t = locale === 'tr' ? {
    orderDetails: 'Sipariş Detayları',
    backToOrders: 'Siparişlere Dön',
    orderNumber: 'Sipariş No',
    orderDate: 'Sipariş Tarihi',
    orderItems: 'Sipariş Ürünleri',
    shippingAddress: 'Teslimat Adresi',
    billingAddress: 'Fatura Adresi',
    paymentInfo: 'Ödeme Bilgileri',
    orderSummary: 'Sipariş Özeti',
    subtotal: 'Ara Toplam',
    shippingCost: 'Kargo Ücreti',
    discount: 'İndirim',
    total: 'Toplam',
    product: 'Ürün',
    quantity: 'Adet',
    unitPrice: 'Birim Fiyat',
    price: 'Fiyat',
    status: 'Durum',
    trackOrder: 'Kargo Takibi',
    cancelOrder: 'Siparişi İptal Et',
    copyNumber: 'Numarayı Kopyala',
    copied: 'Kopyalandı!',
    timeline: 'Sipariş Durumu',
    loading: 'Yükleniyor...',
    notFound: 'Sipariş bulunamadı',
    statuses: {
      pending: 'Beklemede',
      confirmed: 'Onaylandı',
      processing: 'Hazırlanıyor',
      shipped: 'Kargoya Verildi',
      delivered: 'Teslim Edildi',
      cancelled: 'İptal Edildi',
    },
    creditCard: 'Kredi Kartı',
    paymentCompleted: 'Ödeme tamamlandı',
  } : {
    orderDetails: 'Order Details',
    backToOrders: 'Back to Orders',
    orderNumber: 'Order #',
    orderDate: 'Order Date',
    orderItems: 'Order Items',
    shippingAddress: 'Shipping Address',
    billingAddress: 'Billing Address',
    paymentInfo: 'Payment Information',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    shippingCost: 'Shipping Cost',
    discount: 'Discount',
    total: 'Total',
    product: 'Product',
    quantity: 'Qty',
    unitPrice: 'Unit Price',
    price: 'Price',
    status: 'Status',
    trackOrder: 'Track Order',
    cancelOrder: 'Cancel Order',
    copyNumber: 'Copy Number',
    copied: 'Copied!',
    timeline: 'Order Status',
    loading: 'Loading...',
    notFound: 'Order not found',
    statuses: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
    creditCard: 'Credit Card',
    paymentCompleted: 'Payment completed',
  };

  const statusSteps = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const getStatusIndex = (status: string) => statusSteps.indexOf(status);

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800';
      case 'PROCESSING':
      case 'CONFIRMED': return 'bg-amber-100 text-amber-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-zinc-100 text-zinc-800';
    }
  };

  const handleCopyOrderNumber = () => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopiedOrderNumber(true);
      setTimeout(() => setCopiedOrderNumber(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
      </div>
    );
  }

  if (!order) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-12 w-12 text-foreground-muted mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-4">{t.notFound}</h3>
          <Button asChild variant="gold">
            <Link href={`/${locale}/hesabim/siparisler`}>{t.backToOrders}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currentStatusIndex = getStatusIndex(order.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={`/${locale}/hesabim/siparisler`}
            className="inline-flex items-center text-sm text-foreground-muted hover:text-gold transition-colors mb-3"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {t.backToOrders}
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            {t.orderDetails}
            <Badge className={getStatusBadgeColor(order.status)}>
              {t.statuses[order.status as keyof typeof t.statuses] || order.status}
            </Badge>
          </h1>
        </div>
      </div>

      {/* Order Number & Date */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-charcoal to-charcoal-light p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-warm-sand text-sm mb-1">{t.orderNumber}</p>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-bold text-white">{order.orderNumber}</p>
                <button
                  onClick={handleCopyOrderNumber}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
                  title={t.copyNumber}
                >
                  {copiedOrderNumber ? (
                    <Check className="h-4 w-4 text-green-400" />
                  ) : (
                    <Copy className="h-4 w-4 text-warm-sand" />
                  )}
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="text-warm-sand text-sm mb-1">{t.orderDate}</p>
              <p className="text-white font-medium">
                {formatDate(order.createdAt, locale)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Order Status Timeline */}
      {order.status !== 'CANCELLED' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-gold" />
              {t.timeline}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between relative">
              {/* Progress Line */}
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-warm-stone/30" />
              <div
                className="absolute top-5 left-0 h-0.5 bg-gold transition-all duration-500"
                style={{ width: `${Math.max(0, (currentStatusIndex / (statusSteps.length - 1)) * 100)}%` }}
              />

              {statusSteps.map((step, index) => {
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isCompleted
                          ? 'bg-gold text-white shadow-gold'
                          : 'bg-warm-cream text-foreground-muted border-2 border-warm-stone/30'
                      } ${isCurrent ? 'ring-4 ring-gold/20 scale-110' : ''}`}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium text-center ${
                        isCompleted ? 'text-gold' : 'text-foreground-muted'
                      }`}
                    >
                      {t.statuses[step as keyof typeof t.statuses]}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-gold" />
                {t.orderItems}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items?.map((item: OrderItem, idx: number) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-4 p-4 rounded-xl bg-background-secondary hover:bg-warm-cream transition-colors"
                  >
                    <div className="w-16 h-16 rounded-lg bg-warm-cream overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name || 'Product'}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-6 w-6 text-warm-stone" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{item.name || 'Product'}</p>
                      <p className="text-xs text-foreground-muted mt-0.5">SKU: {item.sku || '-'}</p>
                      <p className="text-sm text-foreground-muted mt-1">
                        {item.quantity} x {formatPrice(item.unitPrice, locale)}
                      </p>
                    </div>
                    <p className="font-semibold text-gold text-lg">
                      {formatPrice(item.totalPrice, locale)}
                    </p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t.orderSummary}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-foreground-muted">{t.subtotal}</span>
                <span>{formatPrice(order.subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground-muted">{t.shippingCost}</span>
                <span>{formatPrice(order.shipping || 0, locale)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>{t.discount}</span>
                  <span>-{formatPrice(order.discount, locale)}</span>
                </div>
              )}
              <div className="border-t border-warm-stone/20 pt-3 flex justify-between">
                <span className="font-bold text-lg">{t.total}</span>
                <span className="font-bold text-lg text-gold">{formatPrice(order.total, locale)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold" />
                  {t.shippingAddress}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-1 text-foreground-secondary">
                  <p className="font-medium text-foreground">
                    {order.shippingAddress.fullName}
                  </p>
                  <p>{order.shippingAddress.line1}</p>
                  {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                  <p>
                    {order.shippingAddress.district}, {order.shippingAddress.city}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p className="pt-1 text-foreground-muted">{order.shippingAddress.phone}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-gold" />
                {t.paymentInfo}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-10 h-7 rounded bg-gradient-to-r from-blue-600 to-blue-400 flex items-center justify-center">
                  <CreditCard className="h-4 w-4 text-white" />
                </div>
                <div className="text-sm">
                  <p className="font-medium">{t.creditCard}</p>
                  <p className="text-foreground-muted">{t.paymentCompleted}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
