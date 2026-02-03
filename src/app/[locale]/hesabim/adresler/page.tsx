'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Plus, MapPin, Edit2, Trash2, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc/client';

const addressSchema = z.object({
  title: z.string().min(1, 'Adres başlığı gerekli'),
  firstName: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  lastName: z.string().min(2, 'Soyad en az 2 karakter olmalı'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
  street: z.string().min(5, 'Adres en az 5 karakter olmalı'),
  apartment: z.string().optional(),
  city: z.string().min(2, 'Şehir gerekli'),
  district: z.string().min(2, 'İlçe gerekli'),
  postalCode: z.string().min(5, 'Posta kodu gerekli'),
  isDefault: z.boolean().optional(),
});

type AddressFormData = z.infer<typeof addressSchema>;

interface Address extends AddressFormData {
  _id: string;
}

export default function AddressesPage() {
  const { locale } = useParams<{ locale: string }>();
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: addresses, refetch, isLoading } = trpc.user.getAddresses.useQuery();
  const addAddress = trpc.user.addAddress.useMutation();
  const updateAddress = trpc.user.updateAddress.useMutation();
  const deleteAddress = trpc.user.deleteAddress.useMutation();
  const setDefaultAddress = trpc.user.setDefaultAddress.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
  });

  const t = locale === 'tr' ? {
    addresses: 'Adreslerim',
    addNew: 'Yeni Adres Ekle',
    noAddresses: 'Kayıtlı adresiniz yok',
    default: 'Varsayılan',
    setDefault: 'Varsayılan Yap',
    edit: 'Düzenle',
    delete: 'Sil',
    save: 'Kaydet',
    cancel: 'İptal',
    title: 'Başlık',
    firstName: 'Ad',
    lastName: 'Soyad',
    phone: 'Telefon',
    street: 'Adres',
    apartment: 'Apartman/Daire',
    city: 'Şehir',
    district: 'İlçe',
    postalCode: 'Posta Kodu',
    confirmDelete: 'Bu adresi silmek istediğinize emin misiniz?',
  } : {
    addresses: 'My Addresses',
    addNew: 'Add New Address',
    noAddresses: 'No saved addresses',
    default: 'Default',
    setDefault: 'Set as Default',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    title: 'Title',
    firstName: 'First Name',
    lastName: 'Last Name',
    phone: 'Phone',
    street: 'Street Address',
    apartment: 'Apartment/Suite',
    city: 'City',
    district: 'District',
    postalCode: 'Postal Code',
    confirmDelete: 'Are you sure you want to delete this address?',
  };

  const handleAddNew = () => {
    reset({});
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleEdit = (address: Address) => {
    setValue('title', address.title);
    setValue('firstName', address.firstName);
    setValue('lastName', address.lastName);
    setValue('phone', address.phone);
    setValue('street', address.street);
    setValue('apartment', address.apartment || '');
    setValue('city', address.city);
    setValue('district', address.district);
    setValue('postalCode', address.postalCode);
    setValue('isDefault', address.isDefault);
    setEditingId(address._id);
    setIsAddingNew(false);
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    setEditingId(null);
    reset({});
  };

  const onSubmit = async (data: AddressFormData) => {
    try {
      if (editingId) {
        await updateAddress.mutateAsync({ id: editingId, ...data });
      } else {
        await addAddress.mutateAsync({ ...data, country: 'TR' });
      }
      refetch();
      handleCancel();
    } catch (error) {
      console.error('Failed to save address:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.confirmDelete)) return;

    try {
      await deleteAddress.mutateAsync({ id });
      refetch();
    } catch (error) {
      console.error('Failed to delete address:', error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress.mutateAsync({ id });
      refetch();
    } catch (error) {
      console.error('Failed to set default address:', error);
    }
  };

  const AddressForm = () => (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t.title}
            {...register('title')}
            error={errors.title?.message}
            placeholder="Ev, İş, vb."
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t.firstName}
              {...register('firstName')}
              error={errors.firstName?.message}
            />
            <Input
              label={t.lastName}
              {...register('lastName')}
              error={errors.lastName?.message}
            />
          </div>
          <Input
            label={t.phone}
            type="tel"
            {...register('phone')}
            error={errors.phone?.message}
          />
          <Input
            label={t.street}
            {...register('street')}
            error={errors.street?.message}
          />
          <Input
            label={t.apartment}
            {...register('apartment')}
          />
          <div className="grid grid-cols-3 gap-4">
            <Input
              label={t.city}
              {...register('city')}
              error={errors.city?.message}
            />
            <Input
              label={t.district}
              {...register('district')}
              error={errors.district?.message}
            />
            <Input
              label={t.postalCode}
              {...register('postalCode')}
              error={errors.postalCode?.message}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" variant="gold">
              {t.save}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel}>
              {t.cancel}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="h-12 w-12 bg-zinc-200 rounded-full" />
            <div className="h-4 w-32 bg-zinc-200 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {t.addresses}
          </CardTitle>
          {!isAddingNew && !editingId && (
            <Button variant="gold" size="sm" onClick={handleAddNew}>
              <Plus className="h-4 w-4 mr-2" />
              {t.addNew}
            </Button>
          )}
        </CardHeader>
      </Card>

      {(isAddingNew || editingId) && <AddressForm />}

      {!addresses?.length && !isAddingNew ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-8 w-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-medium mb-4">{t.noAddresses}</h3>
            <Button variant="gold" onClick={handleAddNew}>
              <Plus className="h-4 w-4 mr-2" />
              {t.addNew}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses?.map((address: Address) => (
            <Card key={address._id} className={editingId === address._id ? 'hidden' : ''}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{address.title}</h3>
                    {address.isDefault && (
                      <Badge variant="outline" className="text-[#D4AF37] border-[#D4AF37]">
                        <Check className="h-3 w-3 mr-1" />
                        {t.default}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground space-y-1">
                  <p>{address.firstName} {address.lastName}</p>
                  <p>{address.street}</p>
                  {address.apartment && <p>{address.apartment}</p>}
                  <p>{address.district}, {address.city} {address.postalCode}</p>
                  <p>{address.phone}</p>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t">
                  {!address.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(address._id)}
                    >
                      <Check className="h-3 w-3 mr-1" />
                      {t.setDefault}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(address)}
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    {t.edit}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(address._id)}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    {t.delete}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
