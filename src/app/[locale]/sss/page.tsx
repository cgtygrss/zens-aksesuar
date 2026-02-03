'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, HelpCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export default function FAQPage() {
  const { locale } = useParams<{ locale: string }>();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const t = locale === 'tr' ? {
    title: 'Sıkça Sorulan Sorular',
    subtitle: 'Merak ettiklerinizin cevapları burada',
    searchPlaceholder: 'Soru ara...',
    all: 'Tümü',
    ordering: 'Sipariş',
    shipping: 'Kargo',
    returns: 'İade',
    products: 'Ürünler',
    payment: 'Ödeme',
    noResults: 'Sonuç bulunamadı',
    contactHint: 'Sorunuzun cevabını bulamadınız mı? Bize ulaşın!',
  } : {
    title: 'Frequently Asked Questions',
    subtitle: 'Find answers to your questions here',
    searchPlaceholder: 'Search questions...',
    all: 'All',
    ordering: 'Ordering',
    shipping: 'Shipping',
    returns: 'Returns',
    products: 'Products',
    payment: 'Payment',
    noResults: 'No results found',
    contactHint: "Couldn't find your answer? Contact us!",
  };

  const faqItems: FAQItem[] = locale === 'tr' ? [
    { category: 'ordering', question: 'Nasıl sipariş verebilirim?', answer: 'Web sitemizden ürünleri sepetinize ekleyerek veya özel tasarım aracımızı kullanarak sipariş verebilirsiniz. Ödeme sayfasında adres ve ödeme bilgilerinizi girdikten sonra siparişiniz tamamlanır.' },
    { category: 'ordering', question: 'Siparişimi iptal edebilir miyim?', answer: 'Siparişiniz kargoya verilmeden önce iptal edebilirsiniz. Bunun için müşteri hizmetlerimize ulaşmanız yeterlidir.' },
    { category: 'ordering', question: 'Siparişimi takip edebilir miyim?', answer: 'Evet, siparişiniz kargoya verildiğinde size bir takip numarası gönderilir. Bu numara ile kargo firmasının web sitesinden takip yapabilirsiniz.' },
    { category: 'shipping', question: 'Kargo ücreti ne kadar?', answer: '500 TL üzeri siparişlerde kargo ücretsizdir. 500 TL altı siparişlerde standart kargo ücreti 29.90 TL\'dir.' },
    { category: 'shipping', question: 'Siparişim ne zaman elime ulaşır?', answer: 'İstanbul içi siparişler 1-2 iş günü, diğer iller için 2-4 iş günü içinde teslim edilir.' },
    { category: 'shipping', question: 'Yurt dışına gönderim yapıyor musunuz?', answer: 'Evet, 15\'ten fazla ülkeye gönderim yapıyoruz. Yurt dışı gönderim süreleri ve ücretleri ülkeye göre değişiklik gösterir.' },
    { category: 'returns', question: 'İade süresi ne kadar?', answer: 'Ürünü teslim aldığınız tarihten itibaren 14 gün içinde iade edebilirsiniz.' },
    { category: 'returns', question: 'İade koşulları nelerdir?', answer: 'Ürünün kullanılmamış, orijinal ambalajında ve faturası ile birlikte iade edilmesi gerekmektedir.' },
    { category: 'returns', question: 'İade kargo ücreti kime ait?', answer: 'Ürün arızalı veya yanlış gönderilmişse kargo ücreti bize aittir. Diğer durumlarda kargo ücreti müşteriye aittir.' },
    { category: 'products', question: 'Ürünler hangi malzemeden yapılmış?', answer: 'Ürünlerimiz 925 ayar gümüş, altın kaplama ve paslanmaz çelik gibi kaliteli malzemelerden üretilmektedir. Her ürünün detay sayfasında malzeme bilgisi bulunur.' },
    { category: 'products', question: 'Modüler takı nedir?', answer: 'Modüler takılar, farklı parçaları birbirine bağlayarak kendi benzersiz kombinasyonunuzu oluşturmanızı sağlayan takılardır.' },
    { category: 'products', question: 'Tüm parçalar birbiriyle uyumlu mu?', answer: 'Evet, tüm Zens parçaları birbiriyle uyumlu olarak tasarlanmıştır. Dilediğiniz kombinasyonları oluşturabilirsiniz.' },
    { category: 'payment', question: 'Hangi ödeme yöntemlerini kabul ediyorsunuz?', answer: 'Kredi kartı, banka kartı, havale/EFT ve kapıda ödeme seçeneklerini kabul ediyoruz.' },
    { category: 'payment', question: 'Taksit seçeneği var mı?', answer: 'Evet, anlaşmalı bankaların kredi kartlarıyla 3, 6 ve 9 taksit seçenekleri sunuyoruz.' },
    { category: 'payment', question: 'Ödeme güvenliği nasıl sağlanıyor?', answer: '256-bit SSL şifreleme ile tüm ödeme bilgileriniz güvenle korunmaktadır. Kart bilgileriniz sistemimizde saklanmaz.' },
  ] : [
    { category: 'ordering', question: 'How can I place an order?', answer: 'You can place an order by adding products to your cart on our website or using our custom design tool. Your order is completed after entering your address and payment information on the checkout page.' },
    { category: 'ordering', question: 'Can I cancel my order?', answer: 'You can cancel your order before it is shipped. Just contact our customer service.' },
    { category: 'ordering', question: 'Can I track my order?', answer: 'Yes, when your order is shipped, you will receive a tracking number. You can track it on the courier company\'s website.' },
    { category: 'shipping', question: 'What is the shipping fee?', answer: 'Free shipping for orders over 500 TRY. For orders under 500 TRY, the standard shipping fee is 29.90 TRY.' },
    { category: 'shipping', question: 'When will my order arrive?', answer: 'Orders within Istanbul are delivered in 1-2 business days, other cities in 2-4 business days.' },
    { category: 'shipping', question: 'Do you ship internationally?', answer: 'Yes, we ship to over 15 countries. International shipping times and fees vary by country.' },
    { category: 'returns', question: 'What is the return period?', answer: 'You can return the product within 14 days from the date of delivery.' },
    { category: 'returns', question: 'What are the return conditions?', answer: 'The product must be unused, in its original packaging, and returned with the invoice.' },
    { category: 'returns', question: 'Who pays for return shipping?', answer: 'If the product is defective or wrongly shipped, we cover the shipping cost. Otherwise, the customer pays for shipping.' },
    { category: 'products', question: 'What materials are the products made of?', answer: 'Our products are made from quality materials such as 925 sterling silver, gold plating, and stainless steel. Material information is available on each product detail page.' },
    { category: 'products', question: 'What is modular jewelry?', answer: 'Modular jewelry allows you to create your own unique combinations by connecting different pieces together.' },
    { category: 'products', question: 'Are all pieces compatible with each other?', answer: 'Yes, all Zens pieces are designed to be compatible with each other. You can create any combination you like.' },
    { category: 'payment', question: 'What payment methods do you accept?', answer: 'We accept credit card, debit card, bank transfer, and cash on delivery.' },
    { category: 'payment', question: 'Do you offer installment options?', answer: 'Yes, we offer 3, 6, and 9 installment options with credit cards from partner banks.' },
    { category: 'payment', question: 'How is payment security ensured?', answer: 'All your payment information is securely protected with 256-bit SSL encryption. Your card details are not stored in our system.' },
  ];

  const categories = [
    { id: 'all', label: t.all },
    { id: 'ordering', label: t.ordering },
    { id: 'shipping', label: t.shipping },
    { id: 'returns', label: t.returns },
    { id: 'products', label: t.products },
    { id: 'payment', label: t.payment },
  ];

  const filteredFAQs = faqItems.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
            <HelpCircle className="w-12 h-12 text-gold mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-warm-sand">{t.subtitle}</p>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-stone" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="pl-12 bg-white/5 border-white/20 text-white placeholder:text-warm-stone h-12"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat.id
                    ? 'bg-gold text-white'
                    : 'bg-white/5 text-warm-sand hover:bg-white/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* FAQ List */}
          <div className="space-y-4">
            {filteredFAQs.length === 0 ? (
              <div className="text-center py-12 text-warm-sand">{t.noResults}</div>
            ) : (
              filteredFAQs.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="text-white font-medium pr-4">{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gold flex-shrink-0 transition-transform ${
                        openIndex === index ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {openIndex === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-warm-sand border-t border-white/10 pt-4">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            )}
          </div>

          {/* Contact Hint */}
          <div className="mt-12 bg-gold/10 backdrop-blur-sm rounded-xl p-6 border border-gold/20 text-center">
            <p className="text-warm-sand">{t.contactHint}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
