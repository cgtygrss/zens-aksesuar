'use client';

import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, FolderOpen, ShoppingCart, ArrowLeft } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const pathname = usePathname();
    const locale = (params.locale as string) || 'tr';

    const navItems = [
        { href: `/${locale}/admin`, icon: LayoutDashboard, label: locale === 'tr' ? 'Dashboard' : 'Dashboard' },
        { href: `/${locale}/admin/products`, icon: Package, label: locale === 'tr' ? 'Ürünler' : 'Products' },
        { href: `/${locale}/admin/orders`, icon: ShoppingCart, label: locale === 'tr' ? 'Siparişler' : 'Orders' },
    ];

    return (
        <div className="pt-20 min-h-screen flex">
            {/* Sidebar */}
            <aside className="w-64 bg-[#0d0d0d] border-r border-white/5 p-6 flex-shrink-0 hidden md:block">
                <div className="mb-8">
                    <h2 className="text-[#d4a574] font-bold text-sm tracking-widest uppercase">
                        {locale === 'tr' ? 'Yönetim Paneli' : 'Admin Panel'}
                    </h2>
                </div>
                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || (item.href !== `/${locale}/admin` && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${isActive
                                        ? 'bg-[#d4a574]/10 text-[#d4a574] font-medium'
                                        : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                                    }`}
                            >
                                <item.icon size={18} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-8">
                    <Link href={`/${locale}`} className="flex items-center gap-2 text-white/30 hover:text-white/60 text-sm transition-colors">
                        <ArrowLeft size={16} />
                        {locale === 'tr' ? 'Siteye Dön' : 'Back to Site'}
                    </Link>
                </div>
            </aside>

            {/* Content */}
            <div className="flex-1 p-6 md:p-10 overflow-auto">{children}</div>
        </div>
    );
}
