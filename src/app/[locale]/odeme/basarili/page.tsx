'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle, Package, Truck, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccessPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Ödeme Başarılı!',
    subtitle: 'Siparişiniz alındı ve işleme konuldu.',
    orderNumber: 'Sipariş Numarası',
    orderNumberValue: '#ZNS-2026-001234',
    emailSent: 'Sipariş detayları e-posta adresinize gönderildi.',
    nextStepsTitle: 'Sonraki Adımlar',
    step1Title: 'Sipariş Onayı',
    step1Desc: 'E-posta ile sipariş onayınız gönderildi',
    step2Title: 'Hazırlanıyor',
    step2Desc: 'Siparişiniz özenle hazırlanıyor',
    step3Title: 'Kargoya Verilecek',
    step3Desc: '1-2 iş günü içinde kargoya verilecek',
    step4Title: 'Teslimat',
    step4Desc: '2-4 iş günü içinde teslim edilecek',
    viewOrders: 'Siparişlerimi Görüntüle',
    continueShopping: 'Alışverişe Devam Et',
    thankYou: 'Bizi tercih ettiğiniz için teşekkür ederiz!',
  } : {
    title: 'Payment Successful!',
    subtitle: 'Your order has been received and is being processed.',
    orderNumber: 'Order Number',
    orderNumberValue: '#ZNS-2026-001234',
    emailSent: 'Order details have been sent to your email.',
    nextStepsTitle: 'Next Steps',
    step1Title: 'Order Confirmation',
    step1Desc: 'Order confirmation sent via email',
    step2Title: 'Preparing',
    step2Desc: 'Your order is being carefully prepared',
    step3Title: 'Shipping',
    step3Desc: 'Will be shipped within 1-2 business days',
    step4Title: 'Delivery',
    step4Desc: 'Will be delivered within 2-4 business days',
    viewOrders: 'View My Orders',
    continueShopping: 'Continue Shopping',
    thankYou: 'Thank you for choosing us!',
  };

  const steps = [
    { icon: CheckCircle, title: t.step1Title, desc: t.step1Desc, done: true },
    { icon: Package, title: t.step2Title, desc: t.step2Desc, done: false },
    { icon: Truck, title: t.step3Title, desc: t.step3Desc, done: false },
    { icon: Home, title: t.step4Title, desc: t.step4Desc, done: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-charcoal to-charcoal-light flex items-center justify-center py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/10 text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-500" />
          </motion.div>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{t.title}</h1>
          <p className="text-warm-sand text-lg mb-6">{t.subtitle}</p>

          {/* Order Number */}
          <div className="bg-gold/10 rounded-xl p-4 mb-6 inline-block">
            <p className="text-warm-sand text-sm mb-1">{t.orderNumber}</p>
            <p className="text-gold font-bold text-xl">{t.orderNumberValue}</p>
          </div>

          <p className="text-warm-stone text-sm mb-8">{t.emailSent}</p>

          {/* Progress Steps */}
          <div className="mb-8">
            <h3 className="text-white font-semibold mb-6">{t.nextStepsTitle}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {steps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className={`p-4 rounded-xl ${
                    step.done ? 'bg-green-500/20 border-green-500/30' : 'bg-white/5 border-white/10'
                  } border`}
                >
                  <step.icon
                    className={`w-6 h-6 mx-auto mb-2 ${
                      step.done ? 'text-green-500' : 'text-warm-stone'
                    }`}
                  />
                  <p className={`text-sm font-medium mb-1 ${step.done ? 'text-green-400' : 'text-white'}`}>
                    {step.title}
                  </p>
                  <p className="text-warm-stone text-xs">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={`/${locale}/hesabim/siparisler`}>
              <Button className="bg-gold hover:bg-gold-light text-white w-full sm:w-auto">
                <Package className="w-4 h-4 mr-2" />
                {t.viewOrders}
              </Button>
            </Link>
            <Link href={`/${locale}/urunler`}>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 w-full sm:w-auto">
                {t.continueShopping}
              </Button>
            </Link>
          </div>

          <p className="text-gold-light text-sm mt-8 italic">{t.thankYou}</p>
        </motion.div>
      </div>
    </div>
  );
}
