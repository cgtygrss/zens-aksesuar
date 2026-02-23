'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import Link from 'next/link';

export default function AdminProductsPage() {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadProducts = () => { setLoading(true); fetch('/api/admin/products').then((r) => r.json()).then((d) => { setProducts(d); setLoading(false); }).catch(() => setLoading(false)); };
    useEffect(() => { loadProducts(); }, []);

    const handleDelete = async (id: string) => {
        if (!confirm(locale === 'tr' ? 'Bu ürünü silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this product?')) return;
        await fetch(`/api/admin/products/${id}`, { method: 'DELETE' }); loadProducts();
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--color-text)' }}>
                    <Package size={24} style={{ color: 'var(--color-gold)' }} />
                    {locale === 'tr' ? 'Ürün Yönetimi' : 'Product Management'}
                </h1>
                <Link href={`/${locale}/admin/products/new`} className="px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all" style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-bg)' }}>
                    <Plus size={16} />{locale === 'tr' ? 'Yeni Ürün' : 'New Product'}
                </Link>
            </div>

            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                                {[locale === 'tr' ? 'Ürün' : 'Product', 'SKU', locale === 'tr' ? 'Fiyat' : 'Price', locale === 'tr' ? 'Stok' : 'Stock', locale === 'tr' ? 'Kategori' : 'Category', locale === 'tr' ? 'İşlemler' : 'Actions'].map((h, i) => (
                                    <th key={h} className={`text-xs tracking-wider uppercase px-6 py-3 ${i === 5 ? 'text-right' : 'text-left'}`} style={{ color: 'var(--color-text-faint)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-faint)' }}>
                                                {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover rounded-lg" /> : 'Z'}
                                            </div>
                                            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{product.name?.[locale] || product.name?.tr}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono" style={{ color: 'var(--color-text-muted)' }}>{product.sku}</td>
                                    <td className="px-6 py-4 font-medium text-sm" style={{ color: 'var(--color-gold)' }}>₺{product.price?.toFixed(2)}</td>
                                    <td className="px-6 py-4"><span className={`text-sm ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>{product.stock}</span></td>
                                    <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>{product.category?.name?.[locale] || ''}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={`/${locale}/admin/products/${product._id}/edit`} className="p-2 transition-colors" style={{ color: 'var(--color-text-faint)' }}><Pencil size={16} /></Link>
                                            <button onClick={() => handleDelete(product._id)} className="p-2 hover:text-red-400 transition-colors" style={{ color: 'var(--color-text-faint)' }}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && !loading && (
                                <tr><td colSpan={6} className="px-6 py-10 text-center" style={{ color: 'var(--color-text-faint)' }}>{locale === 'tr' ? 'Henüz ürün eklenmemiş' : 'No products yet'}</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
