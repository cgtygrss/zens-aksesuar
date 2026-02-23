'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function NewProductPage() {
    const params = useParams();
    const router = useRouter();
    const locale = (params.locale as string) || 'tr';
    const [categories, setCategories] = useState<{ _id: string; name: { tr: string; en: string } }[]>([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: { tr: '', en: '' },
        description: { tr: '', en: '' },
        price: '',
        sku: '',
        stock: '',
        weight: '',
        category: '',
        featured: false,
        images: [''],
    });

    useEffect(() => {
        fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d || [])).catch(() => { });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/admin/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    price: parseFloat(form.price),
                    stock: parseInt(form.stock),
                    weight: parseFloat(form.weight || '0'),
                    images: form.images.filter(Boolean),
                }),
            });
            if (res.ok) router.push(`/${locale}/admin/products`);
        } catch { }
        setLoading(false);
    };

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4a574]/50 transition-colors text-sm";

    return (
        <div>
            <Link href={`/${locale}/admin/products`} className="inline-flex items-center gap-2 text-white/40 hover:text-[#d4a574] text-sm mb-6 transition-colors">
                <ArrowLeft size={16} />
                {locale === 'tr' ? 'Ürünlere Dön' : 'Back to Products'}
            </Link>

            <h1 className="text-2xl font-bold text-white mb-8">{locale === 'tr' ? 'Yeni Ürün Ekle' : 'Add New Product'}</h1>

            <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
                <div className="bg-[#111] rounded-2xl p-8 border border-white/5 space-y-5">
                    <h2 className="text-[#d4a574] text-sm font-bold tracking-wider uppercase">{locale === 'tr' ? 'Ürün Bilgileri' : 'Product Info'}</h2>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'İsim (TR)' : 'Name (TR)'}</label>
                            <input value={form.name.tr} onChange={(e) => setForm((p) => ({ ...p, name: { ...p.name, tr: e.target.value } }))} required className={inputClass} />
                        </div>
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'İsim (EN)' : 'Name (EN)'}</label>
                            <input value={form.name.en} onChange={(e) => setForm((p) => ({ ...p, name: { ...p.name, en: e.target.value } }))} required className={inputClass} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Açıklama (TR)' : 'Description (TR)'}</label>
                            <textarea value={form.description.tr} onChange={(e) => setForm((p) => ({ ...p, description: { ...p.description, tr: e.target.value } }))} required rows={3} className={inputClass} />
                        </div>
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Açıklama (EN)' : 'Description (EN)'}</label>
                            <textarea value={form.description.en} onChange={(e) => setForm((p) => ({ ...p, description: { ...p.description, en: e.target.value } }))} required rows={3} className={inputClass} />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Fiyat (₺)' : 'Price (₺)'}</label>
                            <input type="number" step="0.01" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} required className={inputClass} />
                        </div>
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">SKU</label>
                            <input value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))} required className={inputClass} />
                        </div>
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Stok' : 'Stock'}</label>
                            <input type="number" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} required className={inputClass} />
                        </div>
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Ağırlık (g)' : 'Weight (g)'}</label>
                            <input type="number" value={form.weight} onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))} className={inputClass} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Kategori' : 'Category'}</label>
                            <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} required className={inputClass}>
                                <option value="">--</option>
                                {categories.map((cat) => (
                                    <option key={cat._id} value={cat._id} className="bg-[#111]">{cat.name[locale as 'tr' | 'en']}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                                    className="accent-[#d4a574] w-4 h-4"
                                />
                                <span className="text-white/60 text-sm">{locale === 'tr' ? 'Öne Çıkan Ürün' : 'Featured Product'}</span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="text-white/40 text-xs tracking-wider uppercase mb-2 block">{locale === 'tr' ? 'Görsel URL' : 'Image URL'}</label>
                        <input value={form.images[0]} onChange={(e) => setForm((p) => ({ ...p, images: [e.target.value] }))} placeholder="https://..." className={inputClass} />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] px-8 py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center gap-2 transition-all disabled:opacity-50"
                >
                    <Save size={18} />
                    {loading ? '...' : locale === 'tr' ? 'Ürünü Kaydet' : 'Save Product'}
                </button>
            </form>
        </div>
    );
}
