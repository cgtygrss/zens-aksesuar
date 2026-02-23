'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';

export default function AdminOrdersPage() {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => { fetch('/api/admin/dashboard').then((r) => r.json()).then((d) => setOrders(d.recentOrders || [])).catch(() => { }); }, []);

    const statusOptions = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
    const statusColors: Record<string, string> = {
        pending: 'text-yellow-400 bg-yellow-400/10', paid: 'text-emerald-400 bg-emerald-400/10',
        processing: 'text-blue-400 bg-blue-400/10', shipped: 'text-purple-400 bg-purple-400/10',
        delivered: 'text-emerald-500 bg-emerald-500/10', cancelled: 'text-red-400 bg-red-400/10',
    };

    const updateStatus = async (orderId: string, status: string) => {
        await fetch(`/api/admin/orders/${orderId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
        setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-8 flex items-center gap-3" style={{ color: 'var(--color-text)' }}>
                <ShoppingCart size={24} style={{ color: 'var(--color-gold)' }} />
                {locale === 'tr' ? 'Sipariş Yönetimi' : 'Order Management'}
            </h1>

            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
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
                            {orders.map((order) => (
                                <tr key={order._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td className="px-6 py-4 text-sm font-mono" style={{ color: 'var(--color-gold)' }}>{order.orderNumber}</td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{order.customer?.name}</p>
                                        <p className="text-xs" style={{ color: 'var(--color-text-faint)' }}>{order.customer?.email}</p>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-sm" style={{ color: 'var(--color-text)' }}>₺{order.totalAmount?.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <select value={order.status} onChange={(e) => updateStatus(order._id, e.target.value)} className={`text-xs px-3 py-1.5 rounded-full font-medium border-0 cursor-pointer ${statusColors[order.status] || ''}`}>
                                            {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr><td colSpan={5} className="px-6 py-10 text-center" style={{ color: 'var(--color-text-faint)' }}>{locale === 'tr' ? 'Henüz sipariş yok' : 'No orders yet'}</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
