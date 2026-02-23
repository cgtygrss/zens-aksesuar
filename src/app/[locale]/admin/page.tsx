'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DollarSign, Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';

interface DashboardData {
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    totalCustomers: number;
    recentOrders: { _id: string; orderNumber: string; customer: { name: string; email: string }; totalAmount: number; status: string; createdAt: string }[];
    ordersByStatus: Record<string, number>;
}

export default function AdminDashboard() {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const [data, setData] = useState<DashboardData | null>(null);

    useEffect(() => { fetch('/api/admin/dashboard').then((r) => r.json()).then((d) => setData(d)).catch(() => { }); }, []);

    const statusColors: Record<string, string> = {
        pending: 'text-yellow-400 bg-yellow-400/10', paid: 'text-emerald-400 bg-emerald-400/10',
        processing: 'text-blue-400 bg-blue-400/10', shipped: 'text-purple-400 bg-purple-400/10',
        delivered: 'text-emerald-500 bg-emerald-500/10', cancelled: 'text-red-400 bg-red-400/10',
    };

    const statCards = [
        { icon: ShoppingCart, label: locale === 'tr' ? 'Toplam Sipariş' : 'Total Orders', value: data?.totalOrders || 0, color: 'text-blue-400 bg-blue-400/10' },
        { icon: DollarSign, label: locale === 'tr' ? 'Toplam Gelir' : 'Total Revenue', value: `₺${(data?.totalRevenue || 0).toFixed(2)}`, color: 'text-emerald-400 bg-emerald-400/10' },
        { icon: Package, label: locale === 'tr' ? 'Ürünler' : 'Products', value: data?.totalProducts || 0, color: 'text-[#d4a574] bg-[#d4a574]/10' },
        { icon: Users, label: locale === 'tr' ? 'Müşteriler' : 'Customers', value: data?.totalCustomers || 0, color: 'text-purple-400 bg-purple-400/10' },
    ];

    return (
        <div>
            <h1 className="text-2xl font-bold mb-8" style={{ color: 'var(--color-text)' }}>Dashboard</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                {statCards.map((card) => (
                    <div key={card.label} className="rounded-2xl p-6" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
                            <card.icon size={20} />
                        </div>
                        <p className="text-xs tracking-wider uppercase mb-1" style={{ color: 'var(--color-text-muted)' }}>{card.label}</p>
                        <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{card.value}</p>
                    </div>
                ))}
            </div>

            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                <div className="p-6" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <h2 className="font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                        <TrendingUp size={18} style={{ color: 'var(--color-gold)' }} />
                        {locale === 'tr' ? 'Son Siparişler' : 'Recent Orders'}
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                                {[locale === 'tr' ? 'Sipariş No' : 'Order No', locale === 'tr' ? 'Müşteri' : 'Customer', locale === 'tr' ? 'Toplam' : 'Total', locale === 'tr' ? 'Durum' : 'Status', locale === 'tr' ? 'Tarih' : 'Date'].map((h) => (
                                    <th key={h} className="text-left text-xs tracking-wider uppercase px-6 py-3" style={{ color: 'var(--color-text-faint)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data?.recentOrders?.map((order) => (
                                <tr key={order._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td className="px-6 py-4 text-sm font-mono" style={{ color: 'var(--color-gold)' }}>{order.orderNumber}</td>
                                    <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{order.customer?.name}</td>
                                    <td className="px-6 py-4 text-sm font-medium" style={{ color: 'var(--color-text)' }}>₺{order.totalAmount?.toFixed(2)}</td>
                                    <td className="px-6 py-4"><span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[order.status] || ''}`}>{order.status}</span></td>
                                    <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                                </tr>
                            )) || (
                                    <tr><td colSpan={5} className="px-6 py-10 text-center" style={{ color: 'var(--color-text-faint)' }}>{locale === 'tr' ? 'Henüz sipariş yok' : 'No orders yet'}</td></tr>
                                )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
