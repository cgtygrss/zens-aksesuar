'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc/client';

const registerSchema = z.object({
  name: z.string().min(2, 'İsim en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
  confirmPassword: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
  acceptTerms: z.boolean().refine((val) => val === true, 'Kullanım koşullarını kabul etmelisiniz'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerUser = trpc.user.register.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const t = locale === 'tr' ? {
    register: 'Kayıt Ol',
    name: 'Ad Soyad',
    email: 'E-posta',
    password: 'Şifre',
    confirmPassword: 'Şifre Tekrar',
    submit: 'Kayıt Ol',
    hasAccount: 'Zaten hesabınız var mı?',
    login: 'Giriş Yap',
    or: 'veya',
    continueWithGoogle: 'Google ile devam et',
    continueWithFacebook: 'Facebook ile devam et',
    acceptTerms: 'Kullanım koşullarını ve gizlilik politikasını kabul ediyorum',
    termsLink: 'Kullanım Koşulları',
    privacyLink: 'Gizlilik Politikası',
    error: 'Bir hata oluştu',
    emailExists: 'Bu e-posta adresi zaten kayıtlı',
  } : {
    register: 'Register',
    name: 'Full Name',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    submit: 'Register',
    hasAccount: 'Already have an account?',
    login: 'Login',
    or: 'or',
    continueWithGoogle: 'Continue with Google',
    continueWithFacebook: 'Continue with Facebook',
    acceptTerms: 'I accept the terms of service and privacy policy',
    termsLink: 'Terms of Service',
    privacyLink: 'Privacy Policy',
    error: 'An error occurred',
    emailExists: 'This email is already registered',
  };

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await registerUser.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      // Auto login after registration
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        router.push(`/${locale}/giris`);
      } else {
        router.push(`/${locale}`);
        router.refresh();
      }
    } catch (err) {
      const error = err as { message?: string };
      if (error.message?.includes('already exists')) {
        setError(t.emailExists);
      } else {
        setError(t.error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    signIn(provider, { callbackUrl: `/${locale}` });
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t.register}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label={t.name}
              {...register('name')}
              error={errors.name?.message}
            />
            <Input
              label={t.email}
              type="email"
              {...register('email')}
              error={errors.email?.message}
              placeholder="ornek@email.com"
            />
            <Input
              label={t.password}
              type="password"
              {...register('password')}
              error={errors.password?.message}
            />
            <Input
              label={t.confirmPassword}
              type="password"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="acceptTerms"
                {...register('acceptTerms')}
                className="mt-1 rounded"
              />
              <label htmlFor="acceptTerms" className="text-sm text-muted-foreground">
                {t.acceptTerms.split('kullanım koşullarını')[0]}
                <Link href={`/${locale}/kullanim-kosullari`} className="text-[#D4AF37] hover:underline">
                  {t.termsLink}
                </Link>
                {' ve '}
                <Link href={`/${locale}/gizlilik-politikasi`} className="text-[#D4AF37] hover:underline">
                  {t.privacyLink}
                </Link>
                {locale === 'tr' ? '\'nı kabul ediyorum' : ''}
              </label>
            </div>
            {errors.acceptTerms && (
              <p className="text-sm text-red-500">{errors.acceptTerms.message}</p>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button type="submit" variant="gold" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t.submit}...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  {t.submit}
                </>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">{t.or}</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('google')}
            >
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {t.continueWithGoogle}
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('facebook')}
            >
              <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              {t.continueWithFacebook}
            </Button>
          </div>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">{t.hasAccount} </span>
            <Link href={`/${locale}/giris`} className="text-[#D4AF37] hover:underline font-medium">
              {t.login}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
