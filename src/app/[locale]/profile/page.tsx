'use client';

import { useSession, signOut } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { User, Mail, Shield, LogOut, Package, ShoppingBag, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface Order {
    _id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    items: { name: string; quantity: number; price: number }[];
}

const STATUS_STYLES: Record<string, string> = {
    pending: 'text-yellow-500 bg-yellow-500/10',
    paid: 'text-emerald-500 bg-emerald-500/10',
    processing: 'text-blue-400 bg-blue-400/10',
    shipped: 'text-purple-400 bg-purple-400/10',
    delivered: 'text-emerald-600 bg-emerald-600/10',
    cancelled: 'text-red-400 bg-red-400/10',
};

const STATUS_TR: Record<string, string> = {
    pending: 'Beklemede',
    paid: 'Ödendi',
    processing: 'Hazırlanıyor',
    shipped: 'Kargoya Verildi',
    delivered: 'Teslim Edildi',
    cancelled: 'İptal Edildi',
};

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const params = useParams();
    const router = useRouter();
    const locale = params.locale as string;

    const [orders, setOrders] = useState<Order[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push(`/${locale}/login`);
        }
    }, [status, locale, router]);

    useEffect(() => {
        if (status === 'authenticated') {
            setOrdersLoading(true);
            fetch('/api/orders')
                .then((r) => r.json())
                .then((data) => {
                    setOrders(Array.isArray(data) ? data : []);
                    setOrdersLoading(false);
                })
                .catch(() => setOrdersLoading(false));
        }
    }, [status]);

    if (status === 'loading') {
        return (
            <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--color-gold)' }} />
            </div>
        );
    }

    if (!session) return null;

    const user = session.user as { name?: string; email?: string; role?: string; id?: string };

    return (
        <div className="pt-28 pb-20 px-4 min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
            <div className="max-w-5xl mx-auto">
                <h1 className="text-4xl font-bold mb-10" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--color-text)' }}>
                    {locale === 'tr' ? 'Hesabım' : 'My Account'}
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-5">
                        <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            {/* Avatar */}
                            <div className="flex flex-col items-center text-center pb-6 mb-6" style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <div
                                    className="w-20 h-20 rounded-full flex items-center justify-center mb-4 text-3xl font-bold"
                                    style={{ backgroundColor: 'var(--color-gold-bg)', color: 'var(--color-gold)' }}
                                >
                                    {user.name?.charAt(0)?.toUpperCase() || <User size={32} />}
                                </div>
                                <h2 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{user.name}</h2>
                                <span className="text-xs uppercase tracking-widest mt-1" style={{ color: 'var(--color-gold)' }}>{user.role}</span>
                            </div>

                            {/* Contact info */}
                            <div className="space-y-3">
                                <div className="flex items-start gap-3 text-sm">
                                    <Mail size={15} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--color-gold)' }} />
                                    <span className="break-all" style={{ color: 'var(--color-text-secondary)' }}>{user.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Shield size={15} className="flex-shrink-0" style={{ color: 'var(--color-gold)' }} />
                                    <span style={{ color: 'var(--color-text-secondary)' }}>
                                        {user.role === 'admin'
                                            ? (locale === 'tr' ? 'Yönetici Erişimi' : 'Admin Access')
                                            : (locale === 'tr' ? 'Standart Üye' : 'Standard Member')}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
                                className="w-full mt-8 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-300 font-medium text-sm"
                                style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
                            >
                                <LogOut size={16} />
                                {locale === 'tr' ? 'Çıkış Yap' : 'Sign Out'}
                            </button>
                        </div>

                        {/* Admin shortcut */}
                        {user.role === 'admin' && (
                            <Link
                                href={`/${locale}/admin`}
                                className="rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 group"
                                style={{ backgroundColor: 'var(--color-gold-bg)', border: '1px solid var(--color-gold-bg-hover)' }}
                            >
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                                    <ExternalLink size={18} />
                                </div>
                                <div>
                                    <p className="font-bold text-sm" style={{ color: 'var(--color-gold)' }}>
                                        {locale === 'tr' ? 'Yönetim Paneli' : 'Admin Dashboard'}
                                    </p>
                                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                                        {locale === 'tr' ? 'Mağazayı yönet' : 'Manage your store'}
                                    </p>
                                </div>
                            </Link>
                        )}
                    </div>

                    {/* Orders */}
                    <div className="lg:col-span-2">
                        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                            <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <Package size={18} style={{ color: 'var(--color-gold)' }} />
                                <h3 className="font-bold" style={{ color: 'var(--color-text)' }}>
                                    {locale === 'tr' ? 'Siparişlerim' : 'My Orders'}
                                </h3>
                                {orders.length > 0 && (
                                    <span className="ml-auto text-xs px-2.5 py-1 rounded-full font-bold" style={{ backgroundColor: 'var(--color-gold-bg)', color: 'var(--color-gold)' }}>
                                        {orders.length}
                                    </span>
                                )}
                            </div>

                            {ordersLoading ? (
                                <div className="flex justify-center py-16">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: 'var(--color-gold)' }} />
                                </div>
                            ) : orders.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                                    <ShoppingBag size={48} className="mb-4" style={{ color: 'var(--color-text-faint)' }} />
                                    <p className="font-medium mb-2" style={{ color: 'var(--color-text-muted)' }}>
                                        {locale === 'tr' ? 'Henüz sipariş vermediniz.' : 'No orders yet.'}
                                    </p>
                                    <Link
                                        href={`/${locale}/products`}
                                        className="mt-4 px-6 py-2.5 rounded-xl text-sm font-bold transition-all"
                                        style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}
                                    >
                                        {locale === 'tr' ? 'Alışverişe Başla' : 'Start Shopping'}
                                    </Link>
                                </div>
                            ) : (
                                <div className="divide-y" style={{ '--tw-divide-opacity': '1' } as React.CSSProperties}>
                                    {orders.map((order) => (
                                        <div key={order._id} className="px-6 py-4">
                                            <div className="flex items-start justify-between gap-4 mb-2">
                                                <div>
                                                    <p className="text-sm font-bold font-mono" style={{ color: 'var(--color-gold)' }}>
                                                        {order.orderNumber}
                                                    </p>
                                                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-faint)' }}>
                                                        {new Date(order.createdAt).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                    </p>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>
                                                        ₺{order.totalAmount?.toFixed(2)}
                                                    </p>
                                                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium mt-1 inline-block ${STATUS_STYLES[order.status] || 'text-gray-400 bg-gray-400/10'}`}>
                                                        {locale === 'tr' ? (STATUS_TR[order.status] || order.status) : order.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-1 mt-2">
                                                {order.items?.slice(0, 3).map((item, idx) => (
                                                    <span key={idx} className="text-xs px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-muted)' }}>
                                                        {item.name} ×{item.quantity}
                                                    </span>
                                                ))}
                                                {order.items?.length > 3 && (
                                                    <span className="text-xs px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-faint)' }}>
                                                        +{order.items.length - 3} {locale === 'tr' ? 'ürün' : 'more'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
