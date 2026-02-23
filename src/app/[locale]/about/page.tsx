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
                {/* Header */}
                <div className="text-center mb-20">
                    <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
                        <span className="text-gold-gradient">{t('title')}</span>
                    </h1>
                    <p className="text-white/40">{t('subtitle')}</p>
                </div>

                {/* Story */}
                <div className="bg-[#111] rounded-3xl p-10 md:p-16 border border-white/5 mb-16 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4a574]/5 rounded-full blur-3xl" />
                    <p className="text-white/60 text-lg leading-relaxed relative z-10 max-w-3xl">
                        {t('story')}
                    </p>
                </div>

                {/* Mission & Vision */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                    <div className="bg-[#111] rounded-2xl p-8 border border-white/5 hover:border-[#d4a574]/20 transition-all">
                        <div className="w-12 h-12 bg-[#d4a574]/10 rounded-xl flex items-center justify-center mb-6">
                            <Heart size={24} className="text-[#d4a574]" />
                        </div>
                        <h2 className="text-xl font-bold text-[#d4a574] mb-4">{t('mission')}</h2>
                        <p className="text-white/50 leading-relaxed">{t('missionText')}</p>
                    </div>
                    <div className="bg-[#111] rounded-2xl p-8 border border-white/5 hover:border-[#d4a574]/20 transition-all">
                        <div className="w-12 h-12 bg-[#d4a574]/10 rounded-xl flex items-center justify-center mb-6">
                            <Lightbulb size={24} className="text-[#d4a574]" />
                        </div>
                        <h2 className="text-xl font-bold text-[#d4a574] mb-4">{t('vision')}</h2>
                        <p className="text-white/50 leading-relaxed">{t('visionText')}</p>
                    </div>
                </div>

                {/* Values */}
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>{t('values')}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {values.map((val) => (
                        <div key={val.title} className="bg-[#111] rounded-2xl p-8 border border-white/5 text-center hover:border-[#d4a574]/20 transition-all group">
                            <div className="w-14 h-14 bg-[#d4a574]/10 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-[#d4a574]/20 transition-all">
                                <val.icon size={24} className="text-[#d4a574]" />
                            </div>
                            <h3 className="text-white font-bold mb-3">{val.title}</h3>
                            <p className="text-white/40 text-sm leading-relaxed">{val.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
