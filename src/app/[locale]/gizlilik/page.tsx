'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Database, Cookie, Mail } from 'lucide-react';

export default function PrivacyPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Gizlilik Politikası',
    subtitle: 'Kişisel verilerinizin korunması bizim için önemlidir',
    lastUpdated: 'Son güncelleme: Ocak 2026',
    intro: 'Zens Aksesuar olarak, kişisel verilerinizin gizliliğini ve güvenliğini korumayı taahhüt ediyoruz. Bu politika, kişisel bilgilerinizi nasıl topladığımızı, kullandığımızı ve koruduğumuzu açıklamaktadır.',
    section1Title: 'Topladığımız Bilgiler',
    section1Content: 'Web sitemizi kullandığınızda aşağıdaki bilgileri toplayabiliriz:\n\n• Ad, soyad ve iletişim bilgileri\n• E-posta adresi\n• Teslimat ve fatura adresleri\n• Ödeme bilgileri (kart bilgileri sistemimizde saklanmaz)\n• Sipariş geçmişi\n• Cihaz ve tarayıcı bilgileri\n• IP adresi ve konum bilgileri',
    section2Title: 'Bilgilerin Kullanımı',
    section2Content: 'Topladığımız bilgileri aşağıdaki amaçlarla kullanıyoruz:\n\n• Siparişlerinizi işleme koymak ve teslim etmek\n• Müşteri hizmetleri sağlamak\n• Size özel teklifler ve kampanyalar göndermek (izninizle)\n• Web sitemizi geliştirmek ve kişiselleştirmek\n• Yasal yükümlülüklerimizi yerine getirmek',
    section3Title: 'Bilgi Güvenliği',
    section3Content: 'Kişisel verilerinizi korumak için endüstri standardı güvenlik önlemleri uyguluyoruz:\n\n• 256-bit SSL şifreleme\n• Güvenli ödeme altyapısı\n• Düzenli güvenlik denetimleri\n• Yetkisiz erişime karşı koruma sistemleri',
    section4Title: 'Çerez Politikası',
    section4Content: 'Web sitemiz, deneyiminizi geliştirmek için çerezler kullanmaktadır. Çerezler, tercihlerinizi hatırlamak, site trafiğini analiz etmek ve size kişiselleştirilmiş içerik sunmak için kullanılır. Tarayıcı ayarlarınızdan çerezleri kontrol edebilirsiniz.',
    section5Title: 'Üçüncü Taraflar',
    section5Content: 'Kişisel bilgilerinizi yalnızca hizmet sağlayıcılarımızla (kargo şirketleri, ödeme işlemcileri) ve yasal zorunluluk halinde yetkili makamlarla paylaşıyoruz. Bilgilerinizi hiçbir zaman satmıyor veya pazarlama amacıyla üçüncü taraflarla paylaşmıyoruz.',
    section6Title: 'Haklarınız',
    section6Content: 'KVKK kapsamında aşağıdaki haklara sahipsiniz:\n\n• Kişisel verilerinize erişim talep etme\n• Verilerinizin düzeltilmesini isteme\n• Verilerinizin silinmesini talep etme\n• Veri işlemeye itiraz etme\n• Veri taşınabilirliği talep etme',
    contactTitle: 'İletişim',
    contactContent: 'Gizlilik politikamız hakkında sorularınız için bize ulaşabilirsiniz:\n\nE-posta: privacy@zensaksesuar.com\nAdres: İstanbul, Türkiye',
  } : {
    title: 'Privacy Policy',
    subtitle: 'Protecting your personal data is important to us',
    lastUpdated: 'Last updated: January 2026',
    intro: 'At Zens Aksesuar, we are committed to protecting the privacy and security of your personal data. This policy explains how we collect, use, and protect your personal information.',
    section1Title: 'Information We Collect',
    section1Content: 'When you use our website, we may collect the following information:\n\n• Name and contact information\n• Email address\n• Delivery and billing addresses\n• Payment information (card details are not stored in our system)\n• Order history\n• Device and browser information\n• IP address and location data',
    section2Title: 'Use of Information',
    section2Content: 'We use the information we collect for the following purposes:\n\n• Processing and delivering your orders\n• Providing customer service\n• Sending you personalized offers and campaigns (with your permission)\n• Improving and personalizing our website\n• Fulfilling our legal obligations',
    section3Title: 'Information Security',
    section3Content: 'We implement industry-standard security measures to protect your personal data:\n\n• 256-bit SSL encryption\n• Secure payment infrastructure\n• Regular security audits\n• Protection systems against unauthorized access',
    section4Title: 'Cookie Policy',
    section4Content: 'Our website uses cookies to enhance your experience. Cookies are used to remember your preferences, analyze site traffic, and provide personalized content. You can control cookies through your browser settings.',
    section5Title: 'Third Parties',
    section5Content: 'We only share your personal information with our service providers (courier companies, payment processors) and with authorities when legally required. We never sell or share your information with third parties for marketing purposes.',
    section6Title: 'Your Rights',
    section6Content: 'Under GDPR/KVKK, you have the following rights:\n\n• Request access to your personal data\n• Request correction of your data\n• Request deletion of your data\n• Object to data processing\n• Request data portability',
    contactTitle: 'Contact',
    contactContent: 'For questions about our privacy policy, you can contact us:\n\nEmail: privacy@zensaksesuar.com\nAddress: Istanbul, Turkey',
  };

  const sections = [
    { icon: Database, title: t.section1Title, content: t.section1Content },
    { icon: Eye, title: t.section2Title, content: t.section2Content },
    { icon: Lock, title: t.section3Title, content: t.section3Content },
    { icon: Cookie, title: t.section4Title, content: t.section4Content },
    { icon: Shield, title: t.section5Title, content: t.section5Content },
    { icon: Shield, title: t.section6Title, content: t.section6Content },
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
            <Shield className="w-12 h-12 text-gold mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-warm-sand mb-2">{t.subtitle}</p>
            <p className="text-warm-stone text-sm">{t.lastUpdated}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-8">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
          >
            <p className="text-warm-sand leading-relaxed">{t.intro}</p>
          </motion.div>

          {/* Sections */}
          {sections.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <div className="flex items-center gap-3 mb-4">
                <section.icon className="w-6 h-6 text-gold" />
                <h2 className="text-xl font-bold text-white">{section.title}</h2>
              </div>
              <p className="text-warm-sand whitespace-pre-line leading-relaxed">{section.content}</p>
            </motion.div>
          ))}

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gold/10 backdrop-blur-sm rounded-2xl p-8 border border-gold/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-gold" />
              <h2 className="text-xl font-bold text-white">{t.contactTitle}</h2>
            </div>
            <p className="text-warm-sand whitespace-pre-line">{t.contactContent}</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
