import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongoose';
import { Product } from '@/models/Product';
import { Button } from '@/components/ui/button';

export default async function ProductDetailPage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale, slug } = await params;
    setRequestLocale(locale);

    await dbConnect();
    const product = await Product.findOne({ slug, isActive: true }).lean() as any;

    if (!product) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-stone-950 px-4 py-8 md:px-8">
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Image Gallery */}
                <div className="aspect-square bg-stone-900 border border-stone-800 rounded-sm overflow-hidden flex items-center justify-center">
                    {product.images[0] ? (
                        <img src={product.images[0]} alt="Product Image" className="object-cover w-full h-full opacity-90" />
                    ) : (
                        <span className="text-stone-700">No Image Available</span>
                    )}
                </div>

                {/* Product Info */}
                <div className="flex flex-col justify-center space-y-6">
                    <h1 className="text-4xl font-extrabold uppercase tracking-widest text-white">
                        {product.name[locale] || product.name['en']}
                    </h1>
                    <p className="text-2xl text-stone-300 font-light">{product.basePrice} ₺</p>

                    <div className="w-12 h-px bg-stone-800"></div>

                    <p className="text-stone-400 leading-relaxed text-sm">
                        {product.description[locale] || product.description['en']}
                    </p>

                    <div className="space-y-4 pt-4">
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-3">Variants</h3>
                            <div className="flex gap-2flex-wrap">
                                {product.variants.map((v: any) => (
                                    <button key={v.sku} className="px-4 py-2 text-xs border border-stone-700 text-stone-300 hover:border-stone-400 hover:text-white transition-colors uppercase tracking-wider">
                                        {v.color} {v.size ? ` / ${v.size}` : ''}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-6 border-t border-stone-800">
                            <Button size="lg" className="w-full text-base tracking-[0.2em]">Add to Cart</Button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
