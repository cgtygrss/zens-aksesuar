# Zens Aksesuar - Admin Dashboard

## 🎛️ Dashboard Overview

The admin dashboard provides complete control over the Zens Aksesuar e-commerce platform, including product management, order processing, customer management, and analytics.

---

## 📊 Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  ADMIN DASHBOARD                                                                     │
├────────────────────┬────────────────────────────────────────────────────────────────┤
│                    │                                                                 │
│   SIDEBAR          │                    MAIN CONTENT                                │
│                    │                                                                 │
│   ┌────────────┐   │  ┌────────────────────────────────────────────────────────┐   │
│   │ Dashboard  │   │  │                    HEADER                               │   │
│   │ Orders     │   │  │  Search            Notifications    User Menu          │   │
│   │ Products   │   │  └────────────────────────────────────────────────────────┘   │
│   │ Customers  │   │                                                                │
│   │ Analytics  │   │  ┌────────────────────────────────────────────────────────┐   │
│   │ Coupons    │   │  │                                                         │   │
│   │ Content    │   │  │                 DYNAMIC CONTENT                         │   │
│   │ Settings   │   │  │                                                         │   │
│   └────────────┘   │  │                                                         │   │
│                    │  │                                                         │   │
│                    │  │                                                         │   │
│                    │  └────────────────────────────────────────────────────────┘   │
│                    │                                                                 │
└────────────────────┴────────────────────────────────────────────────────────────────┘
```

---

## 📈 Dashboard Home

### Key Metrics Cards

```tsx
// app/(admin)/admin/page.tsx

export default async function AdminDashboard() {
  const [todayOrders, todayRevenue, pendingOrders, lowStockCount] = await Promise.all([
    getTodayOrdersCount(),
    getTodayRevenue(),
    getPendingOrdersCount(),
    getLowStockProductsCount(),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Bugünün Siparişleri"
          value={todayOrders}
          icon={<ShoppingBagIcon />}
          trend="+12%"
          trendUp
        />
        <MetricCard
          title="Bugünün Geliri"
          value={formatPrice(todayRevenue)}
          icon={<CurrencyIcon />}
          trend="+8%"
          trendUp
        />
        <MetricCard
          title="Bekleyen Siparişler"
          value={pendingOrders}
          icon={<ClockIcon />}
          alert={pendingOrders > 10}
        />
        <MetricCard
          title="Düşük Stok"
          value={lowStockCount}
          icon={<ExclamationIcon />}
          alert={lowStockCount > 0}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <OrdersChart />
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentOrdersTable />
        <LowStockAlerts />
      </div>

      {/* Quick Actions */}
      <QuickActions />
    </div>
  );
}
```

### Metrics Card Component

```tsx
// components/admin/MetricCard.tsx

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  alert?: boolean;
}

export function MetricCard({ title, value, icon, trend, trendUp, alert }: MetricCardProps) {
  return (
    <div className={cn(
      'bg-white rounded-xl p-6 shadow-sm border',
      alert ? 'border-red-200 bg-red-50' : 'border-gray-100'
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {trend && (
            <p className={cn(
              'text-xs mt-2 flex items-center gap-1',
              trendUp ? 'text-green-600' : 'text-red-600'
            )}>
              {trendUp ? <ArrowUpIcon className="w-3 h-3" /> : <ArrowDownIcon className="w-3 h-3" />}
              {trend} geçen haftaya göre
            </p>
          )}
        </div>
        <div className={cn(
          'w-10 h-10 rounded-lg flex items-center justify-center',
          alert ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
        )}>
          {icon}
        </div>
      </div>
    </div>
  );
}
```

---

## 📦 Product Management

### Product List

```tsx
// app/(admin)/admin/products/page.tsx

'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/trpc/client';
import { DataTable } from '@/components/admin/DataTable';
import { ProductFilters } from '@/components/admin/products/ProductFilters';

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categoryId: searchParams.get('category') || undefined,
    status: searchParams.get('status') as 'all' | 'active' | 'inactive' || 'all',
    page: parseInt(searchParams.get('page') || '1'),
  });

  const { data, isLoading } = api.admin.products.list.useQuery(filters);
  const deleteProduct = api.admin.products.delete.useMutation();

  const columns = [
    {
      key: 'image',
      label: '',
      width: '60px',
      render: (product) => (
        <img
          src={product.images[0]?.url || '/placeholder.png'}
          alt={product.nameTr}
          className="w-12 h-12 object-cover rounded-lg"
        />
      ),
    },
    {
      key: 'name',
      label: 'Ürün',
      render: (product) => (
        <div>
          <p className="font-medium">{product.nameTr}</p>
          <p className="text-sm text-gray-500">SKU: {product.sku}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Kategori',
      render: (product) => product.category.nameTr,
    },
    {
      key: 'price',
      label: 'Fiyat',
      render: (product) => formatPrice(product.basePriceTRY),
    },
    {
      key: 'stock',
      label: 'Stok',
      render: (product) => {
        const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
        const isLow = totalStock <= 5;
        return (
          <span className={cn(isLow && 'text-red-600 font-medium')}>
            {totalStock}
            {isLow && <ExclamationIcon className="w-4 h-4 inline ml-1" />}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Durum',
      render: (product) => (
        <StatusBadge active={product.isActive} />
      ),
    },
    {
      key: 'actions',
      label: '',
      width: '100px',
      render: (product) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push(`/admin/products/${product.id}`)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(product.id)}
            className="p-2 hover:bg-red-100 text-red-600 rounded-lg"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ürünler</h1>
        <button
          onClick={() => router.push('/admin/products/new')}
          className="btn-primary"
        >
          <PlusIcon className="w-4 h-4" />
          Yeni Ürün
        </button>
      </div>

      <ProductFilters filters={filters} onChange={setFilters} />

      <DataTable
        columns={columns}
        data={data?.products || []}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={(page) => setFilters({ ...filters, page })}
      />
    </div>
  );
}
```

### Product Edit Form

```tsx
// app/(admin)/admin/products/[id]/page.tsx

'use client';

import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '@/lib/trpc/client';
import { productSchema } from '@/lib/validations/product';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { VariantsManager } from '@/components/admin/products/VariantsManager';

export default function ProductEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const isNew = id === 'new';

  const { data: product, isLoading } = api.admin.products.byId.useQuery(
    { id: id as string },
    { enabled: !isNew }
  );

  const updateProduct = api.admin.products.update.useMutation();
  const createProduct = api.admin.products.create.useMutation();

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: product || {
      sku: '',
      slug: '',
      nameEn: '',
      nameTr: '',
      descEn: '',
      descTr: '',
      basePriceTRY: 0,
      categoryId: '',
      slotType: 'NONE',
      tags: [],
      isActive: true,
      isFeatured: false,
    },
  });

  const onSubmit = async (data) => {
    try {
      if (isNew) {
        await createProduct.mutateAsync(data);
      } else {
        await updateProduct.mutateAsync({ id: id as string, ...data });
      }
      router.push('/admin/products');
    } catch (error) {
      // Handle error
    }
  };

  if (isLoading && !isNew) {
    return <LoadingSpinner />;
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {isNew ? 'Yeni Ürün' : 'Ürünü Düzenle'}
        </h1>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="btn-primary"
          >
            {form.formState.isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Temel Bilgiler</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Ürün Adı (Türkçe)</label>
                <input {...form.register('nameTr')} className="input" />
                {form.formState.errors.nameTr && (
                  <p className="error">{form.formState.errors.nameTr.message}</p>
                )}
              </div>
              <div>
                <label className="label">Ürün Adı (İngilizce)</label>
                <input {...form.register('nameEn')} className="input" />
              </div>
              <div className="col-span-2">
                <label className="label">Açıklama (Türkçe)</label>
                <textarea {...form.register('descTr')} className="input" rows={4} />
              </div>
              <div className="col-span-2">
                <label className="label">Açıklama (İngilizce)</label>
                <textarea {...form.register('descEn')} className="input" rows={4} />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Görseller</h2>
            <ImageUploader
              images={form.watch('images') || []}
              onChange={(images) => form.setValue('images', images)}
              maxImages={10}
            />
          </div>

          {/* Variants */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Varyantlar</h2>
            <VariantsManager
              variants={form.watch('variants') || []}
              onChange={(variants) => form.setValue('variants', variants)}
              basePrice={form.watch('basePriceTRY')}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Durum</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-2">
                <input type="checkbox" {...form.register('isActive')} className="checkbox" />
                <span>Aktif</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" {...form.register('isFeatured')} className="checkbox" />
                <span>Öne Çıkan</span>
              </label>
            </div>
          </div>

          {/* Organization */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Organizasyon</h2>
            <div className="space-y-4">
              <div>
                <label className="label">SKU</label>
                <input {...form.register('sku')} className="input" />
              </div>
              <div>
                <label className="label">Slug (URL)</label>
                <input {...form.register('slug')} className="input" />
              </div>
              <div>
                <label className="label">Kategori</label>
                <CategorySelect
                  value={form.watch('categoryId')}
                  onChange={(v) => form.setValue('categoryId', v)}
                />
              </div>
              <div>
                <label className="label">Slot Tipi</label>
                <select {...form.register('slotType')} className="input">
                  <option value="NONE">Yok</option>
                  <option value="CHAIN">Zincir</option>
                  <option value="PENDANT">Kolye Ucu</option>
                  <option value="CHARM">Şans</option>
                  <option value="CLASP">Kilit</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Fiyatlandırma</h2>
            <div>
              <label className="label">Taban Fiyat (₺)</label>
              <input
                type="number"
                step="0.01"
                {...form.register('basePriceTRY', { valueAsNumber: true })}
                className="input"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Etiketler</h2>
            <TagInput
              tags={form.watch('tags') || []}
              onChange={(tags) => form.setValue('tags', tags)}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
```

---

## 📋 Order Management

### Order List

```tsx
// app/(admin)/admin/orders/page.tsx

export default function OrdersPage() {
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
    dateRange: { from: null, to: null },
    page: 1,
  });

  const { data, isLoading } = api.admin.orders.list.useQuery(filters);

  const columns = [
    {
      key: 'orderNumber',
      label: 'Sipariş No',
      render: (order) => (
        <Link href={`/admin/orders/${order.id}`} className="text-blue-600 hover:underline">
          #{order.orderNumber}
        </Link>
      ),
    },
    {
      key: 'customer',
      label: 'Müşteri',
      render: (order) => (
        <div>
          <p className="font-medium">{order.user.name}</p>
          <p className="text-sm text-gray-500">{order.user.email}</p>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Ürünler',
      render: (order) => `${order.items.length} ürün`,
    },
    {
      key: 'total',
      label: 'Toplam',
      render: (order) => formatPrice(order.totalTRY),
    },
    {
      key: 'status',
      label: 'Durum',
      render: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: 'date',
      label: 'Tarih',
      render: (order) => formatDate(order.createdAt),
    },
    {
      key: 'actions',
      label: '',
      render: (order) => (
        <OrderActionsDropdown order={order} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Siparişler</h1>
        <button onClick={exportOrders} className="btn-secondary">
          <DownloadIcon className="w-4 h-4" />
          Dışa Aktar
        </button>
      </div>

      <OrderFilters filters={filters} onChange={setFilters} />

      <DataTable
        columns={columns}
        data={data?.orders || []}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={(page) => setFilters({ ...filters, page })}
      />
    </div>
  );
}
```

### Order Detail

```tsx
// app/(admin)/admin/orders/[id]/page.tsx

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { data: order, isLoading } = api.admin.orders.byId.useQuery({ id: params.id });
  const updateStatus = api.admin.orders.updateStatus.useMutation();
  const createShipment = api.admin.orders.createShipment.useMutation();

  if (isLoading) return <LoadingSpinner />;
  if (!order) return <NotFound />;

  const handleStatusChange = async (newStatus: OrderStatus) => {
    await updateStatus.mutateAsync({ id: order.id, status: newStatus });
  };

  const handleCreateShipment = async (data: ShipmentData) => {
    await createShipment.mutateAsync({ orderId: order.id, ...data });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sipariş #{order.orderNumber}</h1>
          <p className="text-gray-500">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <OrderActionsDropdown order={order} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold mb-4">Sipariş Kalemleri</h2>
          <div className="divide-y">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex gap-4">
                <img
                  src={item.isBundle ? item.bundleData?.previewImage : item.image}
                  alt={item.productName}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-medium">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-sm text-gray-500">{item.variantName}</p>
                  )}
                  {item.isBundle && (
                    <div className="mt-1">
                      <button
                        className="text-sm text-blue-600"
                        onClick={() => openBundleDetails(item.bundleData)}
                      >
                        Bundle detaylarını gör
                      </button>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatPrice(item.totalPrice)}</p>
                  <p className="text-sm text-gray-500">x{item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="border-t pt-4 mt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Ara Toplam</span>
              <span>{formatPrice(order.subtotalTRY)}</span>
            </div>
            {order.discountTRY > 0 && (
              <div className="flex justify-between text-green-600">
                <span>İndirim ({order.couponCode})</span>
                <span>-{formatPrice(order.discountTRY)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Kargo</span>
              <span>{order.shippingTRY === 0 ? 'Ücretsiz' : formatPrice(order.shippingTRY)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Toplam</span>
              <span>{formatPrice(order.totalTRY)}</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Müşteri</h2>
            <div className="space-y-2">
              <p className="font-medium">{order.user.name}</p>
              <p className="text-sm text-gray-500">{order.user.email}</p>
              <p className="text-sm text-gray-500">{order.shippingAddress.phone}</p>
              <Link
                href={`/admin/customers/${order.userId}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Müşteri profilini görüntüle
              </Link>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Teslimat Adresi</h2>
            <address className="text-sm not-italic text-gray-600">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.line1}<br />
              {order.shippingAddress.line2 && <>{order.shippingAddress.line2}<br /></>}
              {order.shippingAddress.district}, {order.shippingAddress.city}<br />
              {order.shippingAddress.postalCode}
            </address>
          </div>

          {/* Shipping */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Kargo</h2>
            {order.shipments.length > 0 ? (
              <div className="space-y-3">
                {order.shipments.map((shipment) => (
                  <div key={shipment.id}>
                    <p className="text-sm">
                      <span className="text-gray-500">Firma: </span>
                      {shipment.carrier}
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">Takip No: </span>
                      <a
                        href={shipment.trackingUrl}
                        target="_blank"
                        className="text-blue-600"
                      >
                        {shipment.trackingNumber}
                      </a>
                    </p>
                    <ShipmentStatusBadge status={shipment.status} />
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 mb-3">Henüz kargoya verilmedi</p>
                {order.status === 'PROCESSING' && (
                  <button
                    onClick={() => openShipmentModal()}
                    className="btn-primary w-full"
                  >
                    Kargoya Ver
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-semibold mb-4">Müşteri Notu</h2>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Sipariş Geçmişi</h2>
        <OrderTimeline history={order.history} />
      </div>
    </div>
  );
}
```

---

## 🔧 Compatibility Rules Manager

### Rules Dashboard

```tsx
// app/(admin)/admin/compatibility/page.tsx

export default function CompatibilityRulesPage() {
  const { data: rules, isLoading } = api.admin.compatibility.list.useQuery();
  const deleteRule = api.admin.compatibility.delete.useMutation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Uyumluluk Kuralları</h1>
          <p className="text-gray-500">
            Takı parçaları arasındaki uyumluluk kurallarını yönetin
          </p>
        </div>
        <Link href="/admin/compatibility/new" className="btn-primary">
          <PlusIcon className="w-4 h-4" />
          Yeni Kural
        </Link>
      </div>

      {/* Rule Types Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h3 className="font-medium text-red-800">Uyumsuz</h3>
          <p className="text-sm text-red-600">
            Bu ürünler birlikte kullanılamaz
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="font-medium text-blue-800">Gerekli</h3>
          <p className="text-sm text-blue-600">
            A seçildiğinde B de gereklidir
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <h3 className="font-medium text-green-800">Önerilen</h3>
          <p className="text-sm text-green-600">
            A seçildiğinde B önerilir
          </p>
        </div>
      </div>

      {/* Rules List */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="divide-y">
          {rules?.map((rule) => (
            <div key={rule.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <RuleTypeBadge type={rule.ruleType} />
                <div>
                  <p className="font-medium">{rule.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatRuleDescription(rule)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusToggle
                  active={rule.isActive}
                  onChange={() => toggleRule(rule.id)}
                />
                <Link
                  href={`/admin/compatibility/${rule.id}`}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <PencilIcon className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(rule.id)}
                  className="p-2 hover:bg-red-100 text-red-600 rounded-lg"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

### Rule Editor

```tsx
// app/(admin)/admin/compatibility/[id]/page.tsx

export default function RuleEditorPage({ params }: { params: { id: string } }) {
  const isNew = params.id === 'new';
  const { data: rule } = api.admin.compatibility.byId.useQuery(
    { id: params.id },
    { enabled: !isNew }
  );

  const form = useForm({
    defaultValues: rule || {
      name: '',
      description: '',
      ruleType: 'INCOMPATIBLE',
      sourceType: 'PRODUCT',
      sourceId: '',
      targetType: 'PRODUCT',
      targetId: '',
      priority: 0,
      messageEn: '',
      messageTr: '',
      isActive: true,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">
        {isNew ? 'Yeni Uyumluluk Kuralı' : 'Kuralı Düzenle'}
      </h1>

      {/* Basic Info */}
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label className="label">Kural Adı</label>
          <input {...form.register('name')} className="input" />
        </div>
        <div>
          <label className="label">Açıklama</label>
          <textarea {...form.register('description')} className="input" rows={2} />
        </div>
        <div>
          <label className="label">Kural Tipi</label>
          <select {...form.register('ruleType')} className="input">
            <option value="INCOMPATIBLE">Uyumsuz</option>
            <option value="REQUIRES">Gerekli</option>
            <option value="RECOMMENDED">Önerilen</option>
          </select>
        </div>
      </div>

      {/* Source */}
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-semibold">Kaynak</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Tip</label>
            <select {...form.register('sourceType')} className="input">
              <option value="PRODUCT">Ürün</option>
              <option value="CATEGORY">Kategori</option>
              <option value="TAG">Etiket</option>
              <option value="MATERIAL">Malzeme</option>
              <option value="SLOT">Slot Tipi</option>
            </select>
          </div>
          <div>
            <label className="label">Değer</label>
            <DynamicSelector
              type={form.watch('sourceType')}
              value={form.watch('sourceId')}
              onChange={(v) => form.setValue('sourceId', v)}
            />
          </div>
        </div>
      </div>

      {/* Target */}
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-semibold">Hedef</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Tip</label>
            <select {...form.register('targetType')} className="input">
              <option value="PRODUCT">Ürün</option>
              <option value="CATEGORY">Kategori</option>
              <option value="TAG">Etiket</option>
              <option value="MATERIAL">Malzeme</option>
              <option value="SLOT">Slot Tipi</option>
            </select>
          </div>
          <div>
            <label className="label">Değer</label>
            <DynamicSelector
              type={form.watch('targetType')}
              value={form.watch('targetId')}
              onChange={(v) => form.setValue('targetId', v)}
            />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-semibold">Kullanıcı Mesajları</h2>
        <div>
          <label className="label">Türkçe Mesaj</label>
          <input
            {...form.register('messageTr')}
            className="input"
            placeholder="Bu ürünler birlikte kullanılamaz"
          />
        </div>
        <div>
          <label className="label">İngilizce Mesaj</label>
          <input
            {...form.register('messageEn')}
            className="input"
            placeholder="These items cannot be used together"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2">
          <input type="checkbox" {...form.register('isActive')} className="checkbox" />
          <span>Aktif</span>
        </label>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            İptal
          </button>
          <button type="submit" className="btn-primary">
            Kaydet
          </button>
        </div>
      </div>
    </form>
  );
}
```

---

## ⚙️ Settings

### Settings Page

```tsx
// app/(admin)/admin/settings/page.tsx

export default function SettingsPage() {
  const { data: settings, isLoading } = api.admin.settings.get.useQuery();
  const updateSettings = api.admin.settings.update.useMutation();

  const tabs = [
    { id: 'general', label: 'Genel' },
    { id: 'shipping', label: 'Kargo' },
    { id: 'payments', label: 'Ödeme' },
    { id: 'notifications', label: 'Bildirimler' },
    { id: 'seo', label: 'SEO' },
  ];

  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ayarlar</h1>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-48 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'w-full text-left px-4 py-2 rounded-lg',
                activeTab === tab.id
                  ? 'bg-charcoal-950 text-white'
                  : 'hover:bg-gray-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl p-6 shadow-sm">
          {activeTab === 'general' && <GeneralSettings settings={settings} />}
          {activeTab === 'shipping' && <ShippingSettings settings={settings} />}
          {activeTab === 'payments' && <PaymentSettings settings={settings} />}
          {activeTab === 'notifications' && <NotificationSettings settings={settings} />}
          {activeTab === 'seo' && <SEOSettings settings={settings} />}
        </div>
      </div>
    </div>
  );
}
```

---

## 🔒 Admin Route Protection

```typescript
// middleware.ts (admin routes section)

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    const session = await getToken({ req: request });

    if (!session) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    if (session.role !== 'ADMIN' && session.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}
```

---

## 📊 Analytics Integration

```tsx
// components/admin/charts/RevenueChart.tsx

import { Line } from 'react-chartjs-2';
import { api } from '@/lib/trpc/client';

export function RevenueChart() {
  const { data } = api.admin.analytics.revenueByDay.useQuery({
    days: 30,
  });

  const chartData = {
    labels: data?.map((d) => formatDate(d.date, 'dd MMM')),
    datasets: [
      {
        label: 'Gelir (₺)',
        data: data?.map((d) => d.revenue),
        borderColor: '#d4af37',
        backgroundColor: 'rgba(212, 175, 55, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="font-semibold mb-4">Son 30 Günlük Gelir</h2>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
}
```
