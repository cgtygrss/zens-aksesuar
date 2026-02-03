'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { RotateCcw, Package, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function ReturnsPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'İade Koşulları',
    subtitle: 'İade ve değişim politikamız hakkında bilgiler',
    periodTitle: 'İade Süresi',
    periodDesc: 'Ürünü teslim aldığınız tarihten itibaren 14 gün içinde iade edebilirsiniz.',
    conditionsTitle: 'İade Koşulları',
    condition1: 'Ürün kullanılmamış ve orijinal durumunda olmalıdır',
    condition2: 'Ürün orijinal ambalajında ve etiketleri ile birlikte olmalıdır',
    condition3: 'Fatura veya irsaliye iade ile birlikte gönderilmelidir',
    condition4: 'Ürün hasarsız ve temiz olmalıdır',
    processTitle: 'İade Süreci',
    step1Title: '1. İade Talebi',
    step1Desc: 'Hesabım sayfasından veya müşteri hizmetleri ile iletişime geçerek iade talebinde bulunun.',
    step2Title: '2. Onay',
    step2Desc: 'İade talebiniz incelendikten sonra onay e-postası alacaksınız.',
    step3Title: '3. Kargoya Ver',
    step3Desc: 'Ürünü belirtilen adrese kargolayın ve takip numarasını paylaşın.',
    step4Title: '4. İade',
    step4Desc: 'Ürün tarafımıza ulaştıktan sonra 3-5 iş günü içinde iade işleminiz tamamlanır.',
    nonReturnableTitle: 'İade Edilemeyecek Ürünler',
    nonReturnable1: 'Kişiselleştirilmiş/özel tasarım ürünler',
    nonReturnable2: 'Hijyen sebebiyle küpeler (açılmamış ambalajda iade edilebilir)',
    nonReturnable3: 'İndirimli/kampanyalı ürünler (mağaza politikasına bağlı)',
    refundTitle: 'İade Yöntemleri',
    refund1Title: 'Kredi Kartı İadesi',
    refund1Desc: 'Aynı karta 5-10 iş günü içinde yansır',
    refund2Title: 'Banka Havalesi',
    refund2Desc: 'IBAN\'ınıza 3-5 iş günü içinde yatırılır',
    refund3Title: 'Mağaza Kredisi',
    refund3Desc: 'Anında hesabınıza tanımlanır',
    shippingTitle: 'Kargo Ücreti',
    shippingDesc: 'Ürün kusurlu veya yanlış gönderilmişse kargo ücreti tarafımızca karşılanır. Diğer iade sebeplerinde kargo ücreti müşteriye aittir.',
    contactTitle: 'Yardım mı lazım?',
    contactDesc: 'İade süreciniz ile ilgili sorularınız için müşteri hizmetlerimize ulaşabilirsiniz.',
  } : {
    title: 'Return Policy',
    subtitle: 'Information about our return and exchange policy',
    periodTitle: 'Return Period',
    periodDesc: 'You can return the product within 14 days from the date of delivery.',
    conditionsTitle: 'Return Conditions',
    condition1: 'The product must be unused and in its original condition',
    condition2: 'The product must be in its original packaging with all tags',
    condition3: 'Invoice or delivery note must be included with the return',
    condition4: 'The product must be undamaged and clean',
    processTitle: 'Return Process',
    step1Title: '1. Return Request',
    step1Desc: 'Submit a return request from your account page or by contacting customer service.',
    step2Title: '2. Approval',
    step2Desc: 'You will receive an approval email after your return request is reviewed.',
    step3Title: '3. Ship',
    step3Desc: 'Ship the product to the specified address and share the tracking number.',
    step4Title: '4. Refund',
    step4Desc: 'Your refund will be processed within 3-5 business days after the product reaches us.',
    nonReturnableTitle: 'Non-Returnable Items',
    nonReturnable1: 'Personalized/custom design products',
    nonReturnable2: 'Earrings for hygiene reasons (can be returned in unopened packaging)',
    nonReturnable3: 'Discounted/promotional items (subject to store policy)',
    refundTitle: 'Refund Methods',
    refund1Title: 'Credit Card Refund',
    refund1Desc: 'Reflected to the same card within 5-10 business days',
    refund2Title: 'Bank Transfer',
    refund2Desc: 'Deposited to your IBAN within 3-5 business days',
    refund3Title: 'Store Credit',
    refund3Desc: 'Credited to your account instantly',
    shippingTitle: 'Shipping Cost',
    shippingDesc: 'If the product is defective or incorrectly shipped, shipping cost is covered by us. For other return reasons, the shipping cost is borne by the customer.',
    contactTitle: 'Need help?',
    contactDesc: 'Contact our customer service for questions about your return process.',
  };

  const conditions = [t.condition1, t.condition2, t.condition3, t.condition4];
  const nonReturnables = [t.nonReturnable1, t.nonReturnable2, t.nonReturnable3];
  const steps = [
    { title: t.step1Title, desc: t.step1Desc },
    { title: t.step2Title, desc: t.step2Desc },
    { title: t.step3Title, desc: t.step3Desc },
    { title: t.step4Title, desc: t.step4Desc },
  ];
  const refunds = [
    { title: t.refund1Title, desc: t.refund1Desc },
    { title: t.refund2Title, desc: t.refund2Desc },
    { title: t.refund3Title, desc: t.refund3Desc },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-charcoal to-charcoal-light">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,169,98,0.15)_0%,transparent_50%)]" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <RotateCcw className="w-12 h-12 text-gold mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-warm-sand">{t.subtitle}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-12">
          {/* Return Period */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gold/20 backdrop-blur-sm rounded-2xl p-8 border border-gold/30 text-center"
          >
            <Clock className="w-10 h-10 text-gold mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">{t.periodTitle}</h2>
            <p className="text-warm-sand">{t.periodDesc}</p>
          </motion.div>

          {/* Conditions */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.conditionsTitle}</h2>
            <div className="space-y-3">
              {conditions.map((condition, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10"
                >
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <p className="text-warm-sand">{condition}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Process Steps */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.processTitle}</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {steps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
                >
                  <h3 className="text-gold font-semibold mb-2">{step.title}</h3>
                  <p className="text-warm-sand text-sm">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Non-Returnable */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.nonReturnableTitle}</h2>
            <div className="space-y-3">
              {nonReturnables.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 bg-red-900/20 backdrop-blur-sm rounded-lg p-4 border border-red-900/30"
                >
                  <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-warm-sand">{item}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Refund Methods */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.refundTitle}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {refunds.map((refund, index) => (
                <motion.div
                  key={refund.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center"
                >
                  <Package className="w-8 h-8 text-gold mx-auto mb-3" />
                  <h3 className="text-white font-semibold mb-1">{refund.title}</h3>
                  <p className="text-warm-sand text-sm">{refund.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Shipping Cost */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
          >
            <AlertTriangle className="w-8 h-8 text-yellow-500 mb-4" />
            <h2 className="text-xl font-bold text-white mb-3">{t.shippingTitle}</h2>
            <p className="text-warm-sand">{t.shippingDesc}</p>
          </motion.div>

          {/* Contact */}
          <div className="bg-gold/10 backdrop-blur-sm rounded-xl p-6 border border-gold/20 text-center">
            <h3 className="text-white font-semibold mb-2">{t.contactTitle}</h3>
            <p className="text-warm-sand text-sm">{t.contactDesc}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
