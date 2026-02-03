'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FileText, Scale, ShoppingBag, CreditCard, Shield, AlertTriangle } from 'lucide-react';

export default function TermsPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Kullanım Koşulları',
    subtitle: 'Hizmet şartlarımız ve kullanım kuralları',
    lastUpdated: 'Son güncelleme: Ocak 2026',
    intro: 'Zens Aksesuar web sitesini kullanarak aşağıdaki şart ve koşulları kabul etmiş olursunuz. Lütfen bu koşulları dikkatlice okuyunuz.',
    section1Title: 'Genel Hükümler',
    section1Content: 'Bu web sitesi Zens Aksesuar tarafından işletilmektedir. Site üzerinden sunulan tüm hizmetler bu kullanım koşullarına tabidir.\n\n• Web sitesini kullanarak bu koşulları kabul etmiş sayılırsınız\n• 18 yaşından küçükseniz, ebeveyn veya vasi gözetiminde kullanmalısınız\n• Hesap bilgilerinizin güvenliğinden siz sorumlusunuz',
    section2Title: 'Alışveriş Koşulları',
    section2Content: 'Sipariş verirken:\n\n• Doğru ve güncel bilgi vermekle yükümlüsünüz\n• Fiyatlar ve stok durumu değişkenlik gösterebilir\n• Sipariş onayı e-posta ile gönderilir\n• Ödeme tamamlanmadan sipariş kesinleşmez\n• Şirket, siparişi kabul etmeme hakkını saklı tutar',
    section3Title: 'Ödeme ve Fiyatlandırma',
    section3Content: 'Tüm fiyatlar Türk Lirası (TRY) cinsindendir ve KDV dahildir.\n\n• Kredi kartı, banka kartı ve havale/EFT kabul edilmektedir\n• Kampanya ve indirimler belirli sürelidir\n• Fiyat hataları durumunda sipariş iptal edilebilir\n• Ödeme bilgileriniz güvenli şekilde işlenir ve saklanmaz',
    section4Title: 'Fikri Mülkiyet',
    section4Content: 'Web sitesindeki tüm içerikler (metin, görsel, logo, tasarım) Zens Aksesuar\'a aittir.\n\n• İçeriklerin izinsiz kullanımı yasaktır\n• Telif hakkı ihlali yasal işlem gerektirebilir\n• Kişisel kullanım dışında çoğaltma yasaktır',
    section5Title: 'Sorumluluk Sınırlaması',
    section5Content: 'Zens Aksesuar:\n\n• Web sitesinin kesintisiz çalışacağını garanti etmez\n• Üçüncü taraf bağlantılardan sorumlu değildir\n• Kullanıcı hatalarından kaynaklanan zararlardan sorumlu tutulamaz\n• Mücbir sebep hallerinde yükümlülüklerden muaftır',
    section6Title: 'Değişiklikler',
    section6Content: 'Zens Aksesuar, bu kullanım koşullarını önceden bildirimde bulunmaksızın değiştirme hakkını saklı tutar. Değişiklikler web sitesinde yayınlandığı anda yürürlüğe girer. Siteyi kullanmaya devam etmeniz, güncel koşulları kabul ettiğiniz anlamına gelir.',
    section7Title: 'Uyuşmazlık Çözümü',
    section7Content: 'Bu koşullardan doğan uyuşmazlıklarda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir. Türkiye Cumhuriyeti kanunları uygulanır.',
    contactTitle: 'İletişim',
    contactContent: 'Kullanım koşullarımız hakkında sorularınız için:\n\nE-posta: legal@zensaksesuar.com',
  } : {
    title: 'Terms of Service',
    subtitle: 'Our service terms and usage rules',
    lastUpdated: 'Last updated: January 2026',
    intro: 'By using the Zens Aksesuar website, you agree to the following terms and conditions. Please read these terms carefully.',
    section1Title: 'General Provisions',
    section1Content: 'This website is operated by Zens Aksesuar. All services offered through the site are subject to these terms of use.\n\n• By using the website, you are deemed to have accepted these terms\n• If you are under 18, you must use it under parental or guardian supervision\n• You are responsible for the security of your account information',
    section2Title: 'Shopping Terms',
    section2Content: 'When placing an order:\n\n• You are obligated to provide accurate and up-to-date information\n• Prices and stock availability may vary\n• Order confirmation is sent via email\n• The order is not finalized until payment is completed\n• The company reserves the right to refuse an order',
    section3Title: 'Payment and Pricing',
    section3Content: 'All prices are in Turkish Lira (TRY) and include VAT.\n\n• Credit card, debit card, and bank transfer are accepted\n• Campaigns and discounts are for a limited time\n• Orders may be cancelled in case of pricing errors\n• Your payment information is securely processed and not stored',
    section4Title: 'Intellectual Property',
    section4Content: 'All content on the website (text, images, logos, designs) belongs to Zens Aksesuar.\n\n• Unauthorized use of content is prohibited\n• Copyright infringement may require legal action\n• Reproduction outside of personal use is prohibited',
    section5Title: 'Limitation of Liability',
    section5Content: 'Zens Aksesuar:\n\n• Does not guarantee uninterrupted website operation\n• Is not responsible for third-party links\n• Cannot be held liable for damages resulting from user errors\n• Is exempt from obligations in cases of force majeure',
    section6Title: 'Changes',
    section6Content: 'Zens Aksesuar reserves the right to change these terms of use without prior notice. Changes take effect as soon as they are published on the website. Continuing to use the site means you accept the current terms.',
    section7Title: 'Dispute Resolution',
    section7Content: 'Istanbul Courts and Enforcement Offices are authorized for disputes arising from these terms. Laws of the Republic of Turkey apply.',
    contactTitle: 'Contact',
    contactContent: 'For questions about our terms of use:\n\nEmail: legal@zensaksesuar.com',
  };

  const sections = [
    { icon: Scale, title: t.section1Title, content: t.section1Content },
    { icon: ShoppingBag, title: t.section2Title, content: t.section2Content },
    { icon: CreditCard, title: t.section3Title, content: t.section3Content },
    { icon: FileText, title: t.section4Title, content: t.section4Content },
    { icon: AlertTriangle, title: t.section5Title, content: t.section5Content },
    { icon: Shield, title: t.section6Title, content: t.section6Content },
    { icon: Scale, title: t.section7Title, content: t.section7Content },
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
            <FileText className="w-12 h-12 text-gold mx-auto mb-6" />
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
            <h2 className="text-xl font-bold text-white mb-3">{t.contactTitle}</h2>
            <p className="text-warm-sand whitespace-pre-line">{t.contactContent}</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
