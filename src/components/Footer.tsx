'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    const t = useTranslations();
    const params = useParams();
    const locale = params.locale as string;

    return (
        <footer style={{ backgroundColor: 'var(--color-bg-secondary)', borderTop: '1px solid var(--color-border)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div>
                        <h3 className="text-2xl font-bold mb-4">
                            <span style={{ color: 'var(--color-gold)' }}>ZENS</span>
                            <span className="font-light ml-1" style={{ color: 'var(--color-text-secondary)' }}>AKSESUAR</span>
                        </h3>
                        <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>
                            {t('footer.description')}
                        </p>
                        <div className="flex gap-4">
                            {[Instagram, Facebook, Twitter].map((Icon, i) => (
                                <a key={i} href="#" className="transition-colors" style={{ color: 'var(--color-text-faint)' }}>
                                    <Icon size={20} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-sm font-semibold tracking-widest uppercase mb-6" style={{ color: 'var(--color-gold)' }}>
                            {t('footer.quickLinks')}
                        </h4>
                        <ul className="space-y-3">
                            {[
                                { href: `/${locale}/products`, label: t('common.products') },
                                { href: `/${locale}/about`, label: t('common.about') },
                                { href: `/${locale}/contact`, label: t('common.contact') },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="transition-colors text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h4 className="text-sm font-semibold tracking-widest uppercase mb-6" style={{ color: 'var(--color-gold)' }}>
                            {t('footer.customerService')}
                        </h4>
                        <ul className="space-y-3">
                            {[t('footer.faq'), t('footer.returnPolicy'), t('footer.privacyPolicy'), t('footer.terms')].map((label) => (
                                <li key={label}>
                                    <a href="#" className="transition-colors text-sm" style={{ color: 'var(--color-text-muted)' }}>{label}</a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-sm font-semibold tracking-widest uppercase mb-6" style={{ color: 'var(--color-gold)' }}>
                            {t('contact.title')}
                        </h4>
                        <ul className="space-y-4">
                            {[
                                { icon: MapPin, text: 'İstanbul, Türkiye' },
                                { icon: Phone, text: '+90 (212) 000 00 00' },
                                { icon: Mail, text: 'info@zensaksesuar.com' },
                            ].map((item) => (
                                <li key={item.text} className="flex items-center gap-3">
                                    <item.icon size={16} style={{ color: 'var(--color-gold)' }} className="flex-shrink-0" />
                                    <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{item.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-16 pt-8 text-center" style={{ borderTop: '1px solid var(--color-border)' }}>
                    <p className="text-sm" style={{ color: 'var(--color-text-faint)' }}>
                        © {new Date().getFullYear()} Zens Aksesuar. {t('footer.rights')}
                    </p>
                </div>
            </div>
        </footer>
    );
}
