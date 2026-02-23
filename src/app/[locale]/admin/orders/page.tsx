'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';

export default function AdminOrdersPage() {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        fetch('/api/admin/dashboard')
            .then((r) => r.json())
            .then((d) => setOrders(d.recentOrders || []))
            .catch(() => { });
    }, []);

    const statusOptions = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
    const statusColors: Record<string, string> = {
        pending: 'text-yellow-400 bg-yellow-400/10',
        paid: 'text-emerald-400 bg-emerald-400/10',
        processing: 'text-blue-400 bg-blue-400/10',
        shipped: 'text-purple-400 bg-purple-400/10',
        delivered: 'text-emerald-500 bg-emerald-500/10',
        cancelled: 'text-red-400 bg-red-400/10',
    };

    const updateStatus = async (orderId: string, status: string) => {
        await fetch(`/api/admin/orders/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
    };

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <ShoppingCart size={24} className="text-[#d4a574]" />
                {locale === 'tr' ? 'Sipariş Yönetimi' : 'Order Management'}
            </h1>

            <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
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
                            {orders.map((order) => (
                                <tr key={order._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                                    <td className="px-6 py-4 text-[#d4a574] text-sm font-mono">{order.orderNumber}</td>
                                    <td className="px-6 py-4">
                                        <p className="text-white/70 text-sm">{order.customer?.name}</p>
                                        <p className="text-white/30 text-xs">{order.customer?.email}</p>
                                    </td>
                                    <td className="px-6 py-4 text-white font-medium text-sm">₺{order.totalAmount?.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateStatus(order._id, e.target.value)}
                                            className={`text-xs px-3 py-1.5 rounded-full font-medium border-0 cursor-pointer ${statusColors[order.status] || 'text-white/50 bg-white/5'}`}
                                        >
                                            {statusOptions.map((s) => (
                                                <option key={s} value={s} className="bg-[#111] text-white">{s}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-white/40 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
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
