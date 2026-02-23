'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DollarSign, Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';

interface DashboardData {
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    totalCustomers: number;
    recentOrders: {
        _id: string;
        orderNumber: string;
        customer: { name: string; email: string };
        totalAmount: number;
        status: string;
        createdAt: string;
    }[];
    ordersByStatus: Record<string, number>;
}

export default function AdminDashboard() {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const [data, setData] = useState<DashboardData | null>(null);

    useEffect(() => {
        fetch('/api/admin/dashboard')
            .then((r) => r.json())
            .then((d) => setData(d))
            .catch(() => { });
    }, []);

    const statusColors: Record<string, string> = {
        pending: 'text-yellow-400 bg-yellow-400/10',
        paid: 'text-emerald-400 bg-emerald-400/10',
        processing: 'text-blue-400 bg-blue-400/10',
        shipped: 'text-purple-400 bg-purple-400/10',
        delivered: 'text-emerald-500 bg-emerald-500/10',
        cancelled: 'text-red-400 bg-red-400/10',
    };

    const statCards = [
        { icon: ShoppingCart, label: locale === 'tr' ? 'Toplam Sipariş' : 'Total Orders', value: data?.totalOrders || 0, color: 'text-blue-400 bg-blue-400/10' },
        { icon: DollarSign, label: locale === 'tr' ? 'Toplam Gelir' : 'Total Revenue', value: `₺${(data?.totalRevenue || 0).toFixed(2)}`, color: 'text-emerald-400 bg-emerald-400/10' },
        { icon: Package, label: locale === 'tr' ? 'Ürünler' : 'Products', value: data?.totalProducts || 0, color: 'text-[#d4a574] bg-[#d4a574]/10' },
        { icon: Users, label: locale === 'tr' ? 'Müşteriler' : 'Customers', value: data?.totalCustomers || 0, color: 'text-purple-400 bg-purple-400/10' },
    ];

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                {statCards.map((card) => (
                    <div key={card.label} className="bg-[#111] rounded-2xl p-6 border border-white/5">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
                            <card.icon size={20} />
                        </div>
                        <p className="text-white/40 text-xs tracking-wider uppercase mb-1">{card.label}</p>
                        <p className="text-white text-2xl font-bold">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h2 className="text-white font-bold flex items-center gap-2">
                        <TrendingUp size={18} className="text-[#d4a574]" />
                        {locale === 'tr' ? 'Son Siparişler' : 'Recent Orders'}
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Sipariş No' : 'Order No'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Müşteri' : 'Customer'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Toplam' : 'Total'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Durum' : 'Status'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Tarih' : 'Date'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.recentOrders?.map((order) => (
                                <tr key={order._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                                    <td className="px-6 py-4 text-[#d4a574] text-sm font-mono">{order.orderNumber}</td>
                                    <td className="px-6 py-4 text-white/70 text-sm">{order.customer?.name}</td>
                                    <td className="px-6 py-4 text-white font-medium text-sm">₺{order.totalAmount?.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[order.status] || 'text-white/50'}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-white/40 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                                </tr>
                            )) || (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-white/30">{locale === 'tr' ? 'Henüz sipariş yok' : 'No orders yet'}</td>
                                    </tr>
                                )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
