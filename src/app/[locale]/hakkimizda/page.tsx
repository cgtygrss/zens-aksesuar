'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, Gem, Users, Award, Target, Sparkles } from 'lucide-react';

export default function AboutPage() {
  const { locale } = useParams<{ locale: string }>();

  const t = locale === 'tr' ? {
    title: 'Hakkımızda',
    subtitle: 'Modüler takı dünyasında yenilikçi tasarımlar',
    storyTitle: 'Hikayemiz',
    storyText1: 'Zens Aksesuar, 2020 yılında takı severlere benzersiz ve kişiselleştirilebilir aksesuarlar sunma vizyonuyla kuruldu. Modüler takı konseptimiz, her parçanın birbirine uyumlu olmasını ve müşterilerimizin kendi tarzlarını yansıtan kombinasyonlar oluşturmasını sağlar.',
    storyText2: 'Her tasarımımız, kalite ve estetiği bir araya getirerek, günlük kullanımdan özel anlara kadar her anınıza eşlik edecek şekilde özenle üretilmektedir.',
    missionTitle: 'Misyonumuz',
    missionText: 'Herkesin kendi benzersiz tarzını ifade edebileceği, kaliteli ve uygun fiyatlı modüler takılar sunmak.',
    visionTitle: 'Vizyonumuz',
    visionText: 'Modüler takı sektöründe Türkiye\'nin lider markası olmak ve global pazarda yer edinmek.',
    valuesTitle: 'Değerlerimiz',
    value1Title: 'Kalite',
    value1Desc: 'En iyi malzemelerle üretim',
    value2Title: 'Yenilik',
    value2Desc: 'Sürekli gelişen tasarımlar',
    value3Title: 'Müşteri Odaklılık',
    value3Desc: 'Müşteri memnuniyeti önceliğimiz',
    value4Title: 'Sürdürülebilirlik',
    value4Desc: 'Çevre dostu üretim süreçleri',
    teamTitle: 'Ekibimiz',
    teamText: 'Deneyimli tasarımcılar, kuyumcular ve müşteri hizmetleri uzmanlarından oluşan ekibimiz, size en iyi deneyimi sunmak için çalışmaktadır.',
    statsCustomers: 'Mutlu Müşteri',
    statsProducts: 'Ürün Çeşidi',
    statsYears: 'Yıllık Deneyim',
    statsCountries: 'Ülkeye Gönderim',
  } : {
    title: 'About Us',
    subtitle: 'Innovative designs in the world of modular jewelry',
    storyTitle: 'Our Story',
    storyText1: 'Zens Aksesuar was founded in 2020 with the vision of offering unique and customizable accessories to jewelry lovers. Our modular jewelry concept ensures that each piece is compatible with each other, allowing our customers to create combinations that reflect their own style.',
    storyText2: 'Each of our designs is carefully crafted to combine quality and aesthetics, accompanying you from everyday use to special moments.',
    missionTitle: 'Our Mission',
    missionText: 'To offer quality and affordable modular jewelry where everyone can express their unique style.',
    visionTitle: 'Our Vision',
    visionText: 'To become Turkey\'s leading brand in the modular jewelry sector and gain a place in the global market.',
    valuesTitle: 'Our Values',
    value1Title: 'Quality',
    value1Desc: 'Production with the best materials',
    value2Title: 'Innovation',
    value2Desc: 'Constantly evolving designs',
    value3Title: 'Customer Focus',
    value3Desc: 'Customer satisfaction is our priority',
    value4Title: 'Sustainability',
    value4Desc: 'Eco-friendly production processes',
    teamTitle: 'Our Team',
    teamText: 'Our team of experienced designers, jewelers, and customer service specialists work to provide you with the best experience.',
    statsCustomers: 'Happy Customers',
    statsProducts: 'Product Varieties',
    statsYears: 'Years of Experience',
    statsCountries: 'Countries Shipped',
  };

  const values = [
    { icon: Gem, title: t.value1Title, desc: t.value1Desc },
    { icon: Sparkles, title: t.value2Title, desc: t.value2Desc },
    { icon: Users, title: t.value3Title, desc: t.value3Desc },
    { icon: Heart, title: t.value4Title, desc: t.value4Desc },
  ];

  const stats = [
    { value: '10,000+', label: t.statsCustomers },
    { value: '500+', label: t.statsProducts },
    { value: '5+', label: t.statsYears },
    { value: '15+', label: t.statsCountries },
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
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-warm-sand">{t.subtitle}</p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-white/10"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">{t.storyTitle}</h2>
              <p className="text-warm-sand mb-4 leading-relaxed">{t.storyText1}</p>
              <p className="text-warm-sand leading-relaxed">{t.storyText2}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-gold mb-2">{stat.value}</div>
                <div className="text-warm-sand text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gold/10 backdrop-blur-sm rounded-2xl p-8 border border-gold/20"
            >
              <Target className="w-10 h-10 text-gold mb-4" />
              <h3 className="text-xl font-bold text-white mb-3">{t.missionTitle}</h3>
              <p className="text-warm-sand">{t.missionText}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gold/10 backdrop-blur-sm rounded-2xl p-8 border border-gold/20"
            >
              <Award className="w-10 h-10 text-gold mb-4" />
              <h3 className="text-xl font-bold text-white mb-3">{t.visionTitle}</h3>
              <p className="text-warm-sand">{t.visionText}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-bold text-white text-center mb-12"
          >
            {t.valuesTitle}
          </motion.h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center"
              >
                <value.icon className="w-8 h-8 text-gold mx-auto mb-4" />
                <h4 className="text-white font-semibold mb-2">{value.title}</h4>
                <p className="text-warm-sand text-sm">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <Users className="w-12 h-12 text-gold mx-auto mb-6" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">{t.teamTitle}</h2>
            <p className="text-warm-sand">{t.teamText}</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
