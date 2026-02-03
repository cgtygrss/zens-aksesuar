'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Package, Eye, ChevronRight, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice, formatDate } from '@/lib/utils';
import { trpc } from '@/lib/trpc/client';

interface OrderItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  total: number;
  items: OrderItem[];
}

export default function OrdersPage() {
  const { locale } = useParams<{ locale: string }>();
  const { data: orders, isLoading } = trpc.orders.list.useQuery();

  const t = locale === 'tr' ? {
    orders: 'Siparişlerim',
    noOrders: 'Henüz siparişiniz yok',
    startShopping: 'Alışverişe Başla',
    orderNumber: 'Sipariş No',
    date: 'Tarih',
    status: 'Durum',
    total: 'Toplam',
    items: 'ürün',
    viewDetails: 'Detayları Gör',
    statuses: {
      pending: 'Beklemede',
      confirmed: 'Onaylandı',
      processing: 'Hazırlanıyor',
      shipped: 'Kargoya Verildi',
      delivered: 'Teslim Edildi',
      cancelled: 'İptal Edildi',
    },
  } : {
    orders: 'My Orders',
    noOrders: 'No orders yet',
    startShopping: 'Start Shopping',
    orderNumber: 'Order #',
    date: 'Date',
    status: 'Status',
    total: 'Total',
    items: 'items',
    viewDetails: 'View Details',
    statuses: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
      case 'confirmed':
        return 'bg-amber-100 text-amber-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-zinc-100 text-zinc-800';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="h-12 w-12 bg-zinc-200 rounded-full" />
            <div className="h-4 w-32 bg-zinc-200 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!orders?.length) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="text-lg font-medium mb-2">{t.noOrders}</h3>
          <Button asChild variant="gold">
            <Link href={`/${locale}/urunler`}>{t.startShopping}</Link>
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
            <Package className="h-5 w-5" />
            {t.orders}
          </CardTitle>
        </CardHeader>
      </Card>

      {orders.map((order: Order) => (
        <Card key={order._id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">
                    {t.orderNumber} {order.orderNumber}
                  </span>
                  <Badge className={getStatusColor(order.status)}>
                    {t.statuses[order.status as keyof typeof t.statuses] || order.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDate(order.createdAt, locale)}
                  </span>
                  <span>
                    {order.items.length} {t.items}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-lg font-bold text-[#D4AF37]">
                  {formatPrice(order.total, locale)}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/${locale}/hesabim/siparisler/${order._id}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    {t.viewDetails}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Order Items Preview */}
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 overflow-x-auto">
                {order.items.slice(0, 4).map((item: OrderItem, idx: number) => (
                  <div key={idx} className="flex-shrink-0">
                    <div className="w-12 h-12 bg-zinc-100 rounded" title={item.name} />
                  </div>
                ))}
                {order.items.length > 4 && (
                  <div className="flex-shrink-0 w-12 h-12 bg-zinc-100 rounded flex items-center justify-center text-sm text-muted-foreground">
                    +{order.items.length - 4}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
