'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Truck, Package, Clock, MapPin, CheckCircle, Globe } from 'lucide-react';

export default function ShippingPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Kargo Bilgileri',
    subtitle: 'Teslimat süreleri ve kargo seçenekleri',
    freeShippingTitle: 'Ücretsiz Kargo',
    freeShippingDesc: '500 TL ve üzeri siparişlerde Türkiye genelinde ücretsiz kargo',
    shippingOptionsTitle: 'Kargo Seçenekleri',
    standardTitle: 'Standart Kargo',
    standardDesc: '2-4 iş günü teslimat',
    standardPrice: '29.90 TL',
    expressTitle: 'Hızlı Kargo',
    expressDesc: '1-2 iş günü teslimat',
    expressPrice: '49.90 TL',
    deliveryTimesTitle: 'Teslimat Süreleri',
    istanbulTitle: 'İstanbul',
    istanbulDesc: '1-2 iş günü',
    otherCitiesTitle: 'Diğer İller',
    otherCitiesDesc: '2-4 iş günü',
    internationalTitle: 'Yurt Dışı',
    internationalDesc: '5-10 iş günü',
    trackingTitle: 'Kargo Takibi',
    trackingDesc: 'Siparişiniz kargoya verildiğinde size SMS ve e-posta ile takip numarası gönderilir. Bu numara ile kargo firmasının web sitesinden siparişinizi takip edebilirsiniz.',
    carriersTitle: 'Anlaşmalı Kargo Firmaları',
    carrier1: 'Yurtiçi Kargo',
    carrier2: 'Aras Kargo',
    carrier3: 'MNG Kargo',
    carrier4: 'DHL (Yurt Dışı)',
    notesTitle: 'Önemli Bilgiler',
    note1: 'Hafta sonu ve resmi tatillerde teslimat yapılmamaktadır.',
    note2: 'Sipariş saatine göre aynı gün kargoya verilebilir.',
    note3: 'Kargo takip numaranız ile anlaşmalı kargo firmalarının web sitelerinden takip yapabilirsiniz.',
    note4: 'Teslimat sırasında alıcının kimlik göstermesi gerekebilir.',
  } : {
    title: 'Shipping Information',
    subtitle: 'Delivery times and shipping options',
    freeShippingTitle: 'Free Shipping',
    freeShippingDesc: 'Free shipping across Turkey for orders over 500 TRY',
    shippingOptionsTitle: 'Shipping Options',
    standardTitle: 'Standard Shipping',
    standardDesc: '2-4 business days delivery',
    standardPrice: '29.90 TRY',
    expressTitle: 'Express Shipping',
    expressDesc: '1-2 business days delivery',
    expressPrice: '49.90 TRY',
    deliveryTimesTitle: 'Delivery Times',
    istanbulTitle: 'Istanbul',
    istanbulDesc: '1-2 business days',
    otherCitiesTitle: 'Other Cities',
    otherCitiesDesc: '2-4 business days',
    internationalTitle: 'International',
    internationalDesc: '5-10 business days',
    trackingTitle: 'Shipment Tracking',
    trackingDesc: 'When your order is shipped, you will receive a tracking number via SMS and email. You can track your order on the courier company\'s website using this number.',
    carriersTitle: 'Partner Courier Companies',
    carrier1: 'Yurtiçi Kargo',
    carrier2: 'Aras Kargo',
    carrier3: 'MNG Kargo',
    carrier4: 'DHL (International)',
    notesTitle: 'Important Information',
    note1: 'No deliveries on weekends and public holidays.',
    note2: 'Orders may be shipped the same day depending on order time.',
    note3: 'You can track your shipment using your tracking number on partner courier websites.',
    note4: 'The recipient may need to show ID during delivery.',
  };

  const shippingOptions = [
    { icon: Truck, title: t.standardTitle, desc: t.standardDesc, price: t.standardPrice },
    { icon: Package, title: t.expressTitle, desc: t.expressDesc, price: t.expressPrice },
  ];

  const deliveryTimes = [
    { icon: MapPin, title: t.istanbulTitle, desc: t.istanbulDesc },
    { icon: Truck, title: t.otherCitiesTitle, desc: t.otherCitiesDesc },
    { icon: Globe, title: t.internationalTitle, desc: t.internationalDesc },
  ];

  const notes = [t.note1, t.note2, t.note3, t.note4];
  const carriers = [t.carrier1, t.carrier2, t.carrier3, t.carrier4];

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
            <Truck className="w-12 h-12 text-gold mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-warm-sand">{t.subtitle}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-12">
          {/* Free Shipping Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gold/20 backdrop-blur-sm rounded-2xl p-8 border border-gold/30 text-center"
          >
            <Package className="w-10 h-10 text-gold mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">{t.freeShippingTitle}</h2>
            <p className="text-warm-sand">{t.freeShippingDesc}</p>
          </motion.div>

          {/* Shipping Options */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.shippingOptionsTitle}</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {shippingOptions.map((option, index) => (
                <motion.div
                  key={option.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
                >
                  {typeof option.icon === 'function' ? (
                    <option.icon className="w-8 h-8 text-gold mb-4" />
                  ) : null}
                  <h3 className="text-white font-semibold text-lg mb-1">{option.title}</h3>
                  <p className="text-warm-sand text-sm mb-3">{option.desc}</p>
                  <p className="text-gold font-bold text-lg">{option.price}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Delivery Times */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.deliveryTimesTitle}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {deliveryTimes.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center"
                >
                  {typeof item.icon === 'function' ? (
                    <item.icon className="w-8 h-8 text-gold mx-auto mb-3" />
                  ) : null}
                  <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                  <p className="text-warm-sand text-sm">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Tracking */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
          >
            <Clock className="w-8 h-8 text-gold mb-4" />
            <h2 className="text-xl font-bold text-white mb-3">{t.trackingTitle}</h2>
            <p className="text-warm-sand">{t.trackingDesc}</p>
          </motion.div>

          {/* Carriers */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.carriersTitle}</h2>
            <div className="flex flex-wrap gap-4">
              {carriers.map((carrier, index) => (
                <motion.div
                  key={carrier}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-lg px-5 py-3 border border-white/10"
                >
                  <span className="text-warm-sand">{carrier}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">{t.notesTitle}</h2>
            <div className="space-y-3">
              {notes.map((note, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                  <p className="text-warm-sand">{note}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
