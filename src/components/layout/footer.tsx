import Link from 'next/link';
import { Instagram, Facebook, Twitter, Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';

interface FooterProps {
  locale: string;
}

export function Footer({ locale }: FooterProps) {
  const t = locale === 'tr' ? {
    about: 'Hakkımızda',
    contact: 'İletişim',
    faq: 'S.S.S.',
    shipping: 'Kargo Bilgileri',
    returns: 'İade Koşulları',
    privacy: 'Gizlilik Politikası',
    terms: 'Kullanım Koşulları',
    company: 'Şirket',
    support: 'Destek',
    legal: 'Yasal',
    followUs: 'Bizi Takip Edin',
    newsletter: 'Bültenimize abone olun',
    emailPlaceholder: 'E-posta adresiniz',
    subscribe: 'Abone Ol',
    rights: 'Tüm hakları saklıdır.',
    slogan: 'Parçala, Birleştir, Kendin Ol',
    description: 'Modüler takı parçalarını birleştirerek kendi benzersiz aksesuarlarınızı tasarlayın.',
  } : {
    about: 'About Us',
    contact: 'Contact',
    faq: 'FAQ',
    shipping: 'Shipping Info',
    returns: 'Return Policy',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    company: 'Company',
    support: 'Support',
    legal: 'Legal',
    followUs: 'Follow Us',
    newsletter: 'Subscribe to our newsletter',
    emailPlaceholder: 'Your email address',
    subscribe: 'Subscribe',
    rights: 'All rights reserved.',
    slogan: 'Mix, Match, Be Yourself',
    description: 'Design your own unique accessories by combining modular jewelry parts.',
  };

  const footerLinks = {
    company: [
      { label: t.about, href: `/${locale}/hakkimizda` },
      { label: t.contact, href: `/${locale}/iletisim` },
    ],
    support: [
      { label: t.faq, href: `/${locale}/sss` },
      { label: t.shipping, href: `/${locale}/kargo` },
      { label: t.returns, href: `/${locale}/iade` },
    ],
    legal: [
      { label: t.privacy, href: `/${locale}/gizlilik` },
      { label: t.terms, href: `/${locale}/kosullar` },
    ],
  };

  const socialLinks = [
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
  ];

  return (
    <footer className="bg-charcoal text-warm-cream">
      {/* Main Footer */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link href={`/${locale}`} className="inline-block">
              <span className="text-3xl font-bold tracking-tight">
                <span className="text-white">ZEN</span>
                <span className="text-gold">S</span>
              </span>
            </Link>
            <p className="text-warm-sand text-sm leading-relaxed max-w-xs">
              {t.description}
            </p>
            <p className="text-gold-light text-sm font-medium italic">
              &ldquo;{t.slogan}&rdquo;
            </p>
            
            {/* Social Links */}
            <div className="flex items-center space-x-3 pt-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-warm-sand hover:bg-gold hover:text-white transition-all duration-300"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-6 grid grid-cols-3 gap-8">
            {/* Company */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t.company}
              </h3>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-warm-sand text-sm hover:text-gold transition-colors duration-200 inline-flex items-center group"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t.support}
              </h3>
              <ul className="space-y-3">
                {footerLinks.support.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-warm-sand text-sm hover:text-gold transition-colors duration-200 inline-flex items-center group"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t.legal}
              </h3>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-warm-sand text-sm hover:text-gold transition-colors duration-200 inline-flex items-center group"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              {t.newsletter}
            </h3>
            <form className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-warm-stone" />
                <input
                  type="email"
                  placeholder={t.emailPlaceholder}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-warm-stone focus:outline-none focus:border-gold transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gold hover:bg-gold-light text-white font-medium text-sm py-2.5 rounded-lg transition-colors duration-200"
              >
                {t.subscribe}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-warm-stone text-sm">
              © {new Date().getFullYear()} Zens Aksesuar. {t.rights}
            </p>
            <div className="flex items-center space-x-6 text-warm-stone text-sm">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                İstanbul, Türkiye
              </span>
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                +90 555 123 4567
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
