'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Truck, 
  CreditCard, 
  Lock,
  Package
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import { useCartStore, CartItem } from '@/stores/cart';
import { trpc } from '@/lib/trpc/client';

const addressSchema = z.object({
  title: z.string().min(1, 'Adres başlığı gerekli'),
  firstName: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  lastName: z.string().min(2, 'Soyad en az 2 karakter olmalı'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
  street: z.string().min(5, 'Adres en az 5 karakter olmalı'),
  apartment: z.string().optional(),
  city: z.string().min(2, 'Şehir gerekli'),
  district: z.string().min(2, 'İlçe gerekli'),
  postalCode: z.string().min(5, 'Posta kodu gerekli'),
});

type AddressFormData = z.infer<typeof addressSchema>;

type Step = 'address' | 'shipping' | 'payment' | 'confirmation';

const STEPS: Step[] = ['address', 'shipping', 'payment', 'confirmation'];

interface ShippingOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

export default function CheckoutPage() {
  const { locale } = useParams<{ locale: string }>();
  const [currentStep, setCurrentStep] = useState<Step>('address');
  const [shippingAddress, setShippingAddress] = useState<AddressFormData | null>(null);
  const [billingAddress, setBillingAddress] = useState<AddressFormData | null>(null);
  const [useSameAddress, setUseSameAddress] = useState(true);
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { items, getSubtotal, clearCart } = useCartStore();
  const createOrder = trpc.orders.create.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
  });

  const t = locale === 'tr' ? {
    checkout: 'Ödeme',
    address: 'Adres',
    shipping: 'Kargo',
    payment: 'Ödeme',
    confirmation: 'Onay',
    shippingAddress: 'Teslimat Adresi',
    billingAddress: 'Fatura Adresi',
    useSameAddress: 'Teslimat adresiyle aynı',
    continue: 'Devam Et',
    back: 'Geri',
    placeOrder: 'Siparişi Tamamla',
    orderPlaced: 'Siparişiniz Alındı!',
    orderNumber: 'Sipariş Numarası',
    orderEmail: 'Sipariş detayları e-posta adresinize gönderildi.',
    viewOrders: 'Siparişlerimi Görüntüle',
    continueShopping: 'Alışverişe Devam Et',
    selectShipping: 'Kargo Yöntemi Seçin',
    paymentMethod: 'Ödeme Yöntemi',
    creditCard: 'Kredi Kartı',
    cardNumber: 'Kart Numarası',
    cardName: 'Kart Üzerindeki İsim',
    expiryDate: 'Son Kullanma Tarihi',
    cvv: 'CVV',
    securePayment: '256-bit SSL şifreleme ile güvenli ödeme',
    orderSummary: 'Sipariş Özeti',
    subtotal: 'Ara Toplam',
    shippingCost: 'Kargo',
    total: 'Toplam',
    emptyCart: 'Sepetiniz boş',
    title: 'Başlık',
    firstName: 'Ad',
    lastName: 'Soyad',
    phone: 'Telefon',
    street: 'Adres',
    apartment: 'Apartman/Daire',
    city: 'Şehir',
    district: 'İlçe',
    postalCode: 'Posta Kodu',
    processing: 'İşleniyor...',
  } : {
    checkout: 'Checkout',
    address: 'Address',
    shipping: 'Shipping',
    payment: 'Payment',
    confirmation: 'Confirmation',
    shippingAddress: 'Shipping Address',
    billingAddress: 'Billing Address',
    useSameAddress: 'Same as shipping address',
    continue: 'Continue',
    back: 'Back',
    placeOrder: 'Place Order',
    orderPlaced: 'Your Order Has Been Placed!',
    orderNumber: 'Order Number',
    orderEmail: 'Order details have been sent to your email.',
    viewOrders: 'View My Orders',
    continueShopping: 'Continue Shopping',
    selectShipping: 'Select Shipping Method',
    paymentMethod: 'Payment Method',
    creditCard: 'Credit Card',
    cardNumber: 'Card Number',
    cardName: 'Name on Card',
    expiryDate: 'Expiry Date',
    cvv: 'CVV',
    securePayment: 'Secure payment with 256-bit SSL encryption',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    shippingCost: 'Shipping',
    total: 'Total',
    emptyCart: 'Your cart is empty',
    title: 'Title',
    firstName: 'First Name',
    lastName: 'Last Name',
    phone: 'Phone',
    street: 'Street Address',
    apartment: 'Apartment/Suite',
    city: 'City',
    district: 'District',
    postalCode: 'Postal Code',
    processing: 'Processing...',
  };

  const shippingOptions: ShippingOption[] = [
    {
      id: 'standard',
      name: locale === 'tr' ? 'Standart Kargo' : 'Standard Shipping',
      description: locale === 'tr' ? 'DHL ile teslimat' : 'Delivery via DHL',
      price: 29.99,
      estimatedDays: locale === 'tr' ? '3-5 iş günü' : '3-5 business days',
    },
    {
      id: 'express',
      name: locale === 'tr' ? 'Hızlı Kargo' : 'Express Shipping',
      description: locale === 'tr' ? 'DHL Express ile teslimat' : 'Delivery via DHL Express',
      price: 59.99,
      estimatedDays: locale === 'tr' ? '1-2 iş günü' : '1-2 business days',
    },
    {
      id: 'free',
      name: locale === 'tr' ? 'Ücretsiz Kargo' : 'Free Shipping',
      description: locale === 'tr' ? '500 TL üzeri siparişlerde' : 'For orders over 500 TL',
      price: 0,
      estimatedDays: locale === 'tr' ? '5-7 iş günü' : '5-7 business days',
    },
  ];

  const subtotal = getSubtotal();
  const shippingCost = selectedShipping?.price || 0;
  const total = subtotal + shippingCost;

  const stepIndex = STEPS.indexOf(currentStep);

  const onAddressSubmit = (data: AddressFormData) => {
    setShippingAddress(data);
    if (useSameAddress) {
      setBillingAddress(data);
    }
    setCurrentStep('shipping');
  };

  const handleShippingSelect = () => {
    if (selectedShipping) {
      setCurrentStep('payment');
    }
  };

  const handlePayment = async () => {
    if (!shippingAddress || !selectedShipping) return;

    setIsProcessing(true);

    try {
      const orderItems = items.map((item: CartItem) => ({
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
        isBundle: item.isBundle,
        bundleData: item.bundleData,
      }));

      await createOrder.mutateAsync({
        items: orderItems,
        shippingAddress: {
          ...shippingAddress,
          country: 'TR',
        },
        billingAddress: {
          ...(billingAddress || shippingAddress),
          country: 'TR',
        },
        shippingMethod: selectedShipping.id,
        shippingCost: selectedShipping.price,
        subtotal,
        total,
      });

      clearCart();
      setCurrentStep('confirmation');
    } catch (error) {
      console.error('Order failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0 && currentStep !== 'confirmation') {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">{t.emptyCart}</h1>
        <Button asChild variant="gold">
          <Link href={`/${locale}/urunler`}>{t.continueShopping}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center">
          {STEPS.map((step, index) => (
            <div key={step} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  index <= stepIndex
                    ? 'bg-[#D4AF37] text-white'
                    : 'bg-zinc-200 text-zinc-500'
                }`}
              >
                {index < stepIndex ? (
                  <Check className="h-5 w-5" />
                ) : (
                  {
                    address: <MapPin className="h-5 w-5" />,
                    shipping: <Truck className="h-5 w-5" />,
                    payment: <CreditCard className="h-5 w-5" />,
                    confirmation: <Package className="h-5 w-5" />,
                  }[step]
                )}
              </div>
              <span
                className={`ml-2 text-sm font-medium hidden sm:inline ${
                  index <= stepIndex ? 'text-[#D4AF37]' : 'text-zinc-500'
                }`}
              >
                {t[step]}
              </span>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-12 h-1 mx-4 rounded ${
                    index < stepIndex ? 'bg-[#D4AF37]' : 'bg-zinc-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {/* Address Step */}
            {currentStep === 'address' && (
              <Card>
                <CardHeader>
                  <CardTitle>{t.shippingAddress}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(onAddressSubmit)} className="space-y-4">
                    <Input
                      label={t.title}
                      {...register('title')}
                      error={errors.title?.message}
                      placeholder="Ev, İş, vb."
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label={t.firstName}
                        {...register('firstName')}
                        error={errors.firstName?.message}
                      />
                      <Input
                        label={t.lastName}
                        {...register('lastName')}
                        error={errors.lastName?.message}
                      />
                    </div>
                    <Input
                      label={t.phone}
                      type="tel"
                      {...register('phone')}
                      error={errors.phone?.message}
                      placeholder="+90 5XX XXX XX XX"
                    />
                    <Input
                      label={t.street}
                      {...register('street')}
                      error={errors.street?.message}
                    />
                    <Input
                      label={t.apartment}
                      {...register('apartment')}
                    />
                    <div className="grid grid-cols-3 gap-4">
                      <Input
                        label={t.city}
                        {...register('city')}
                        error={errors.city?.message}
                      />
                      <Input
                        label={t.district}
                        {...register('district')}
                        error={errors.district?.message}
                      />
                      <Input
                        label={t.postalCode}
                        {...register('postalCode')}
                        error={errors.postalCode?.message}
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        id="useSameAddress"
                        checked={useSameAddress}
                        onChange={(e) => setUseSameAddress(e.target.checked)}
                        className="rounded"
                      />
                      <label htmlFor="useSameAddress" className="text-sm">
                        {t.useSameAddress}
                      </label>
                    </div>

                    <Button type="submit" variant="gold" className="w-full">
                      {t.continue}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Shipping Step */}
            {currentStep === 'shipping' && (
              <Card>
                <CardHeader>
                  <CardTitle>{t.selectShipping}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {shippingOptions
                    .filter((opt) => opt.id !== 'free' || subtotal >= 500)
                    .map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedShipping(option)}
                        className={`w-full p-4 border rounded-lg text-left transition-colors ${
                          selectedShipping?.id === option.id
                            ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{option.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {option.description}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {option.estimatedDays}
                            </div>
                          </div>
                          <div className="font-semibold text-[#D4AF37]">
                            {option.price === 0
                              ? locale === 'tr'
                                ? 'Ücretsiz'
                                : 'Free'
                              : formatPrice(option.price, locale)}
                          </div>
                        </div>
                      </button>
                    ))}

                  <div className="flex gap-4 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep('address')}
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      {t.back}
                    </Button>
                    <Button
                      variant="gold"
                      className="flex-1"
                      onClick={handleShippingSelect}
                      disabled={!selectedShipping}
                    >
                      {t.continue}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Payment Step */}
            {currentStep === 'payment' && (
              <Card>
                <CardHeader>
                  <CardTitle>{t.paymentMethod}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 border rounded-lg border-[#D4AF37] bg-[#D4AF37]/10">
                    <div className="flex items-center gap-3 mb-4">
                      <CreditCard className="h-6 w-6 text-[#D4AF37]" />
                      <span className="font-medium">{t.creditCard}</span>
                    </div>
                    <div className="space-y-4">
                      <Input
                        label={t.cardNumber}
                        placeholder="1234 5678 9012 3456"
                      />
                      <Input
                        label={t.cardName}
                        placeholder="JOHN DOE"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label={t.expiryDate}
                          placeholder="MM/YY"
                        />
                        <Input
                          label={t.cvv}
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lock className="h-4 w-4" />
                    <span>{t.securePayment}</span>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep('shipping')}
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      {t.back}
                    </Button>
                    <Button
                      variant="gold"
                      className="flex-1"
                      onClick={handlePayment}
                      disabled={isProcessing}
                    >
                      {isProcessing ? t.processing : t.placeOrder}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Confirmation Step */}
            {currentStep === 'confirmation' && (
              <Card className="text-center py-12">
                <CardContent className="space-y-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Check className="h-10 w-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold">{t.orderPlaced}</h2>
                  <p className="text-muted-foreground">{t.orderEmail}</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Button asChild variant="gold">
                      <Link href={`/${locale}/hesabim/siparisler`}>
                        {t.viewOrders}
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={`/${locale}/urunler`}>
                        {t.continueShopping}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>

        {/* Order Summary Sidebar */}
        {currentStep !== 'confirmation' && (
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>{t.orderSummary}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item: CartItem) => (
                    <div key={item.variantId} className="flex gap-3">
                      <div className="w-12 h-12 bg-zinc-100 rounded flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                        <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                      </div>
                      <span className="text-sm font-medium">
                        {formatPrice(item.price * item.quantity, locale)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.subtotal}</span>
                    <span>{formatPrice(subtotal, locale)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.shippingCost}</span>
                    <span>
                      {selectedShipping
                        ? selectedShipping.price === 0
                          ? locale === 'tr'
                            ? 'Ücretsiz'
                            : 'Free'
                          : formatPrice(shippingCost, locale)
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>{t.total}</span>
                    <span className="text-[#D4AF37]">{formatPrice(total, locale)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
