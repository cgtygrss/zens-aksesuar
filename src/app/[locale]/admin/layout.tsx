'use client';

import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, ShoppingCart, ArrowLeft } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const pathname = usePathname();
    const locale = (params.locale as string) || 'tr';

    const navItems = [
        { href: `/${locale}/admin`, icon: LayoutDashboard, label: 'Dashboard' },
        { href: `/${locale}/admin/products`, icon: Package, label: locale === 'tr' ? 'Ürünler' : 'Products' },
        { href: `/${locale}/admin/orders`, icon: ShoppingCart, label: locale === 'tr' ? 'Siparişler' : 'Orders' },
    ];

    return (
        <div className="pt-20 min-h-screen flex">
            <aside className="w-64 p-6 flex-shrink-0 hidden md:block" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderRight: '1px solid var(--color-border)' }}>
                <div className="mb-8">
                    <h2 className="font-bold text-sm tracking-widest uppercase" style={{ color: 'var(--color-gold)' }}>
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
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all"
                                style={isActive
                                    ? { backgroundColor: 'var(--color-gold-bg)', color: 'var(--color-gold)', fontWeight: 500 }
                                    : { color: 'var(--color-text-muted)' }}
                            >
                                <item.icon size={18} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="mt-auto pt-8">
                    <Link href={`/${locale}`} className="flex items-center gap-2 text-sm transition-colors" style={{ color: 'var(--color-text-faint)' }}>
                        <ArrowLeft size={16} />
                        {locale === 'tr' ? 'Siteye Dön' : 'Back to Site'}
                    </Link>
                </div>
            </aside>
            <div className="flex-1 p-6 md:p-10 overflow-auto">{children}</div>
        </div>
    );
}
