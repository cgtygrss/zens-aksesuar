'use client';

import { useTranslations } from 'next-intl';
import { Gem, Heart, Lightbulb, Shield } from 'lucide-react';

export default function AboutPage() {
    const t = useTranslations('about');

    const values = [
        { icon: Gem, title: t('quality'), desc: t('qualityText') },
        { icon: Shield, title: t('trust'), desc: t('trustText') },
        { icon: Lightbulb, title: t('innovation'), desc: t('innovationText') },
    ];

    return (
        <div className="pt-24 pb-16 px-4">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-20">
                    <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('title')}</span>
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>{t('subtitle')}</p>
                </div>

                {/* Story */}
                <div className="rounded-3xl p-10 md:p-16 mb-16 relative overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl" style={{ backgroundColor: 'var(--color-gold-bg)' }} />
                    <p className="text-lg leading-relaxed relative z-10 max-w-3xl" style={{ color: 'var(--color-text-secondary)' }}>
                        {t('story')}
                    </p>
                </div>

                {/* Mission & Vision */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                    {[
                        { icon: Heart, title: t('mission'), text: t('missionText') },
                        { icon: Lightbulb, title: t('vision'), text: t('visionText') },
                    ].map((item) => (
                        <div key={item.title} className="rounded-2xl p-8 transition-all" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6" style={{ backgroundColor: 'var(--color-gold-bg)' }}>
                                <item.icon size={24} style={{ color: 'var(--color-gold)' }} />
                            </div>
                            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--color-gold)' }}>{item.title}</h2>
                            <p className="leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{item.text}</p>
                        </div>
                    ))}
                </div>

                {/* Values */}
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--color-text)' }}>{t('values')}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {values.map((val) => (
                        <div key={val.title} className="rounded-2xl p-8 text-center transition-all group" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-all" style={{ backgroundColor: 'var(--color-gold-bg)' }}>
                                <val.icon size={24} style={{ color: 'var(--color-gold)' }} />
                            </div>
                            <h3 className="font-bold mb-3" style={{ color: 'var(--color-text)' }}>{val.title}</h3>
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{val.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
