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
        <footer className="bg-[#050505] border-t border-[#d4a574]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div>
                        <h3 className="text-2xl font-bold mb-4">
                            <span className="text-[#d4a574]">ZENS</span>
                            <span className="text-white/90 font-light ml-1">AKSESUAR</span>
                        </h3>
                        <p className="text-white/50 text-sm leading-relaxed mb-6">
                            {t('footer.description')}
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="text-white/40 hover:text-[#d4a574] transition-colors">
                                <Instagram size={20} />
                            </a>
                            <a href="#" className="text-white/40 hover:text-[#d4a574] transition-colors">
                                <Facebook size={20} />
                            </a>
                            <a href="#" className="text-white/40 hover:text-[#d4a574] transition-colors">
                                <Twitter size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-[#d4a574] text-sm font-semibold tracking-widest uppercase mb-6">
                            {t('footer.quickLinks')}
                        </h4>
                        <ul className="space-y-3">
                            <li>
                                <Link href={`/${locale}/products`} className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('common.products')}
                                </Link>
                            </li>
                            <li>
                                <Link href={`/${locale}/about`} className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('common.about')}
                                </Link>
                            </li>
                            <li>
                                <Link href={`/${locale}/contact`} className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('common.contact')}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h4 className="text-[#d4a574] text-sm font-semibold tracking-widest uppercase mb-6">
                            {t('footer.customerService')}
                        </h4>
                        <ul className="space-y-3">
                            <li>
                                <a href="#" className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('footer.faq')}
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('footer.returnPolicy')}
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('footer.privacyPolicy')}
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-white/50 hover:text-[#d4a574] transition-colors text-sm">
                                    {t('footer.terms')}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-[#d4a574] text-sm font-semibold tracking-widest uppercase mb-6">
                            {t('contact.title')}
                        </h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <MapPin size={16} className="text-[#d4a574] mt-0.5 flex-shrink-0" />
                                <span className="text-white/50 text-sm">İstanbul, Türkiye</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={16} className="text-[#d4a574] flex-shrink-0" />
                                <span className="text-white/50 text-sm">+90 (212) 000 00 00</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={16} className="text-[#d4a574] flex-shrink-0" />
                                <span className="text-white/50 text-sm">info@zensaksesuar.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-16 pt-8 border-t border-white/5 text-center">
                    <p className="text-white/30 text-sm">
                        © {new Date().getFullYear()} Zens Aksesuar. {t('footer.rights')}
                    </p>
                </div>
            </div>
        </footer>
    );
}
