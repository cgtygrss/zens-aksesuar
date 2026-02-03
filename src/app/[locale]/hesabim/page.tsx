'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc/client';

const profileSchema = z.object({
  name: z.string().min(2, 'İsim en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
  newPassword: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
  confirmPassword: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
});

type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { locale } = useParams<{ locale: string }>();
  const { data: session, update } = useSession();
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const updateProfile = trpc.user.updateProfile.useMutation();
  const changePassword = trpc.user.changePassword.useMutation();

  const t = locale === 'tr' ? {
    profile: 'Profil Bilgileri',
    personalInfo: 'Kişisel Bilgiler',
    name: 'Ad Soyad',
    email: 'E-posta',
    phone: 'Telefon',
    saveChanges: 'Değişiklikleri Kaydet',
    changePassword: 'Şifre Değiştir',
    currentPassword: 'Mevcut Şifre',
    newPassword: 'Yeni Şifre',
    confirmPassword: 'Şifre Tekrar',
    updatePassword: 'Şifreyi Güncelle',
    profileUpdated: 'Profil güncellendi',
    passwordChanged: 'Şifre değiştirildi',
    error: 'Bir hata oluştu',
    saving: 'Kaydediliyor...',
  } : {
    profile: 'Profile Information',
    personalInfo: 'Personal Information',
    name: 'Full Name',
    email: 'Email',
    phone: 'Phone',
    saveChanges: 'Save Changes',
    changePassword: 'Change Password',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    updatePassword: 'Update Password',
    profileUpdated: 'Profile updated',
    passwordChanged: 'Password changed',
    error: 'An error occurred',
    saving: 'Saving...',
  };

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: session?.user?.name || '',
      email: session?.user?.email || '',
      phone: '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    setMessage(null);

    try {
      await updateProfile.mutateAsync(data);
      await update({ name: data.name });
      setMessage({ type: 'success', text: t.profileUpdated });
    } catch {
      setMessage({ type: 'error', text: t.error });
    } finally {
      setIsSaving(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    setIsChangingPassword(true);
    setMessage(null);

    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      resetPassword();
      setMessage({ type: 'success', text: t.passwordChanged });
    } catch {
      setMessage({ type: 'error', text: t.error });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {t.personalInfo}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <Input
              label={t.name}
              {...registerProfile('name')}
              error={profileErrors.name?.message}
            />
            <Input
              label={t.email}
              type="email"
              {...registerProfile('email')}
              error={profileErrors.email?.message}
              disabled
            />
            <Input
              label={t.phone}
              type="tel"
              {...registerProfile('phone')}
              error={profileErrors.phone?.message}
              placeholder="+90 5XX XXX XX XX"
            />

            {message && (
              <div
                className={`p-3 rounded-lg ${
                  message.type === 'success'
                    ? 'bg-green-50 text-green-800'
                    : 'bg-red-50 text-red-800'
                }`}
              >
                {message.text}
              </div>
            )}

            <Button type="submit" variant="gold" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t.saving}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {t.saveChanges}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>{t.changePassword}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
            <Input
              label={t.currentPassword}
              type="password"
              {...registerPassword('currentPassword')}
              error={passwordErrors.currentPassword?.message}
            />
            <Input
              label={t.newPassword}
              type="password"
              {...registerPassword('newPassword')}
              error={passwordErrors.newPassword?.message}
            />
            <Input
              label={t.confirmPassword}
              type="password"
              {...registerPassword('confirmPassword')}
              error={passwordErrors.confirmPassword?.message}
            />

            <Button type="submit" variant="outline" disabled={isChangingPassword}>
              {isChangingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t.saving}
                </>
              ) : (
                t.updatePassword
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
