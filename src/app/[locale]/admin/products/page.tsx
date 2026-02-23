'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import Link from 'next/link';

export default function AdminProductsPage() {
    const params = useParams();
    const router = useRouter();
    const locale = (params.locale as string) || 'tr';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadProducts = () => {
        setLoading(true);
        fetch('/api/admin/products')
            .then((r) => r.json())
            .then((d) => { setProducts(d); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => { loadProducts(); }, []);

    const handleDelete = async (id: string) => {
        if (!confirm(locale === 'tr' ? 'Bu ürünü silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this product?')) return;
        await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
        loadProducts();
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Package size={24} className="text-[#d4a574]" />
                    {locale === 'tr' ? 'Ürün Yönetimi' : 'Product Management'}
                </h1>
                <Link
                    href={`/${locale}/admin/products/new`}
                    className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all"
                >
                    <Plus size={16} />
                    {locale === 'tr' ? 'Yeni Ürün' : 'New Product'}
                </Link>
            </div>

            <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Ürün' : 'Product'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">SKU</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Fiyat' : 'Price'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Stok' : 'Stock'}</th>
                                <th className="text-left text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'Kategori' : 'Category'}</th>
                                <th className="text-right text-white/30 text-xs tracking-wider uppercase px-6 py-3">{locale === 'tr' ? 'İşlemler' : 'Actions'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center text-[#d4a574]/30 text-sm font-bold flex-shrink-0">
                                                {product.images?.[0] ? (
                                                    <img src={product.images[0]} alt="" className="w-full h-full object-cover rounded-lg" />
                                                ) : 'Z'}
                                            </div>
                                            <span className="text-white/80 text-sm">{product.name?.[locale] || product.name?.tr}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-white/40 text-sm font-mono">{product.sku}</td>
                                    <td className="px-6 py-4 text-[#d4a574] font-medium text-sm">₺{product.price?.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-sm ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {product.stock}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-white/40 text-sm">{product.category?.name?.[locale] || ''}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/${locale}/admin/products/${product._id}/edit`}
                                                className="text-white/30 hover:text-[#d4a574] transition-colors p-2"
                                            >
                                                <Pencil size={16} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(product._id)}
                                                className="text-white/30 hover:text-red-400 transition-colors p-2"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-white/30">
                                        {locale === 'tr' ? 'Henüz ürün eklenmemiş' : 'No products yet'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
