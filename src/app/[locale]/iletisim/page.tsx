'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const contactSchema = z.object({
  name: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  phone: z.string().optional(),
  subject: z.string().min(5, 'Konu en az 5 karakter olmalı'),
  message: z.string().min(10, 'Mesaj en az 10 karakter olmalı'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { locale } = useParams<{ locale: string }>();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const t = locale === 'tr' ? {
    title: 'İletişim',
    subtitle: 'Sorularınız için bize ulaşın',
    formTitle: 'Bize Yazın',
    name: 'Adınız',
    email: 'E-posta',
    phone: 'Telefon (Opsiyonel)',
    subject: 'Konu',
    message: 'Mesajınız',
    send: 'Gönder',
    sending: 'Gönderiliyor...',
    successTitle: 'Mesajınız Alındı!',
    successText: 'En kısa sürede size dönüş yapacağız.',
    sendAnother: 'Yeni Mesaj Gönder',
    contactInfo: 'İletişim Bilgileri',
    addressTitle: 'Adres',
    address: 'İstanbul, Türkiye',
    phoneTitle: 'Telefon',
    phoneValue: '+90 212 555 0000',
    emailTitle: 'E-posta',
    emailValue: 'info@zensaksesuar.com',
    hoursTitle: 'Çalışma Saatleri',
    hours: 'Pazartesi - Cumartesi: 09:00 - 18:00',
    faqHint: 'Sıkça sorulan sorular için SSS sayfamızı ziyaret edebilirsiniz.',
  } : {
    title: 'Contact',
    subtitle: 'Get in touch with us for your questions',
    formTitle: 'Write to Us',
    name: 'Your Name',
    email: 'Email',
    phone: 'Phone (Optional)',
    subject: 'Subject',
    message: 'Your Message',
    send: 'Send',
    sending: 'Sending...',
    successTitle: 'Message Received!',
    successText: 'We will get back to you as soon as possible.',
    sendAnother: 'Send Another Message',
    contactInfo: 'Contact Information',
    addressTitle: 'Address',
    address: 'Istanbul, Turkey',
    phoneTitle: 'Phone',
    phoneValue: '+90 212 555 0000',
    emailTitle: 'Email',
    emailValue: 'info@zensaksesuar.com',
    hoursTitle: 'Working Hours',
    hours: 'Monday - Saturday: 09:00 - 18:00',
    faqHint: 'For frequently asked questions, you can visit our FAQ page.',
  };

  const onSubmit = async (data: ContactFormData) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log('Contact form submitted:', data);
    setIsLoading(false);
    setIsSubmitted(true);
    reset();
  };

  const contactDetails = [
    { icon: MapPin, title: t.addressTitle, value: t.address },
    { icon: Phone, title: t.phoneTitle, value: t.phoneValue },
    { icon: Mail, title: t.emailTitle, value: t.emailValue },
    { icon: Clock, title: t.hoursTitle, value: t.hours },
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

      {/* Contact Section */}
      <section className="py-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              {isSubmitted ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                  <h3 className="text-2xl font-bold text-white mb-2">{t.successTitle}</h3>
                  <p className="text-warm-sand mb-8">{t.successText}</p>
                  <Button
                    onClick={() => setIsSubmitted(false)}
                    className="bg-gold hover:bg-gold-light text-white"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {t.sendAnother}
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white mb-6">{t.formTitle}</h2>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                      <label className="block text-warm-sand text-sm mb-2">{t.name}</label>
                      <Input
                        {...register('name')}
                        className="bg-white/5 border-white/20 text-white placeholder:text-warm-stone"
                        placeholder={t.name}
                      />
                      {errors.name && (
                        <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-warm-sand text-sm mb-2">{t.email}</label>
                        <Input
                          {...register('email')}
                          type="email"
                          className="bg-white/5 border-white/20 text-white placeholder:text-warm-stone"
                          placeholder={t.email}
                        />
                        {errors.email && (
                          <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-warm-sand text-sm mb-2">{t.phone}</label>
                        <Input
                          {...register('phone')}
                          type="tel"
                          className="bg-white/5 border-white/20 text-white placeholder:text-warm-stone"
                          placeholder={t.phone}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-warm-sand text-sm mb-2">{t.subject}</label>
                      <Input
                        {...register('subject')}
                        className="bg-white/5 border-white/20 text-white placeholder:text-warm-stone"
                        placeholder={t.subject}
                      />
                      {errors.subject && (
                        <p className="text-red-400 text-sm mt-1">{errors.subject.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-warm-sand text-sm mb-2">{t.message}</label>
                      <textarea
                        {...register('message')}
                        rows={5}
                        className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-warm-stone focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all resize-none"
                        placeholder={t.message}
                      />
                      {errors.message && (
                        <p className="text-red-400 text-sm mt-1">{errors.message.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gold hover:bg-gold-light text-white h-12"
                    >
                      {isLoading ? (
                        <>
                          <span className="animate-spin mr-2">⏳</span>
                          {t.sending}
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          {t.send}
                        </>
                      )}
                    </Button>
                  </form>
                </>
              )}
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-8">{t.contactInfo}</h2>
              
              {contactDetails.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="flex items-start gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-5 border border-white/10"
                >
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                    <p className="text-warm-sand">{item.value}</p>
                  </div>
                </motion.div>
              ))}

              <div className="bg-gold/10 backdrop-blur-sm rounded-xl p-5 border border-gold/20 mt-8">
                <p className="text-warm-sand text-sm">{t.faqHint}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
