'use client';

import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { User, Package, MapPin, Heart, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AccountLayoutProps {
  children: React.ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  const { locale } = useParams<{ locale: string }>();
  const pathname = usePathname();

  const t = locale === 'tr' ? {
    myAccount: 'Hesabım',
    profile: 'Profil',
    orders: 'Siparişlerim',
    addresses: 'Adreslerim',
    wishlist: 'Favorilerim',
    logout: 'Çıkış Yap',
  } : {
    myAccount: 'My Account',
    profile: 'Profile',
    orders: 'My Orders',
    addresses: 'My Addresses',
    wishlist: 'Wishlist',
    logout: 'Logout',
  };

  const menuItems = [
    { href: `/${locale}/hesabim`, label: t.profile, icon: User },
    { href: `/${locale}/hesabim/siparisler`, label: t.orders, icon: Package },
    { href: `/${locale}/hesabim/adresler`, label: t.addresses, icon: MapPin },
    { href: `/${locale}/hesabim/favoriler`, label: t.wishlist, icon: Heart },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{t.myAccount}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-[#D4AF37]/10 text-[#D4AF37]'
                          : 'hover:bg-zinc-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
                
                <hr className="my-4" />
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => signOut({ callbackUrl: `/${locale}` })}
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  {t.logout}
                </Button>
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {children}
        </div>
      </div>
    </div>
  );
}
