'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { XCircle, RefreshCw, Phone, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentFailedPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Ödeme Başarısız',
    subtitle: 'Ödemeniz işlenirken bir sorun oluştu.',
    reasons: 'Olası Sebepler',
    reason1: 'Yetersiz bakiye',
    reason2: 'Kart limiti aşıldı',
    reason3: 'Kart bilgileri hatalı',
    reason4: 'Banka tarafından reddedildi',
    reason5: 'İnternet bağlantısı sorunu',
    tryAgain: 'Tekrar Dene',
    changePayment: 'Ödeme Yöntemini Değiştir',
    backToCart: 'Sepete Dön',
    needHelp: 'Yardıma mı ihtiyacınız var?',
    contactSupport: 'Müşteri hizmetlerimizle iletişime geçin',
    phone: '+90 212 555 0000',
  } : {
    title: 'Payment Failed',
    subtitle: 'There was a problem processing your payment.',
    reasons: 'Possible Reasons',
    reason1: 'Insufficient balance',
    reason2: 'Card limit exceeded',
    reason3: 'Incorrect card information',
    reason4: 'Rejected by bank',
    reason5: 'Internet connection issue',
    tryAgain: 'Try Again',
    changePayment: 'Change Payment Method',
    backToCart: 'Back to Cart',
    needHelp: 'Need help?',
    contactSupport: 'Contact our customer service',
    phone: '+90 212 555 0000',
  };

  const reasons = [t.reason1, t.reason2, t.reason3, t.reason4, t.reason5];

  return (
    <div className="min-h-screen bg-gradient-to-b from-charcoal to-charcoal-light flex items-center justify-center py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/10 text-center"
        >
          {/* Error Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6"
          >
            <XCircle className="w-12 h-12 text-red-500" />
          </motion.div>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{t.title}</h1>
          <p className="text-warm-sand text-lg mb-8">{t.subtitle}</p>

          {/* Possible Reasons */}
          <div className="bg-red-900/20 rounded-xl p-6 mb-8 text-left">
            <h3 className="text-white font-semibold mb-4">{t.reasons}</h3>
            <ul className="space-y-2">
              {reasons.map((reason, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-2 text-warm-sand text-sm"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                  {reason}
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link href={`/${locale}/odeme`}>
              <Button className="bg-gold hover:bg-gold-light text-white w-full sm:w-auto">
                <RefreshCw className="w-4 h-4 mr-2" />
                {t.tryAgain}
              </Button>
            </Link>
            <Link href={`/${locale}/sepet`}>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.backToCart}
              </Button>
            </Link>
          </div>

          {/* Help Section */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <p className="text-white font-medium mb-2">{t.needHelp}</p>
            <p className="text-warm-sand text-sm mb-3">{t.contactSupport}</p>
            <a
              href={`tel:${t.phone.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 text-gold hover:text-gold-light transition-colors"
            >
              <Phone className="w-4 h-4" />
              {t.phone}
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
