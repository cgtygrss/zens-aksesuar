import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import dbConnect from '@/lib/mongoose';
import { Product } from '@/models/Product';
import { Link } from '@/i18n/routing';

export default async function ProductsPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations({ locale, namespace: 'Common' });

    await dbConnect();
    const products = await Product.find({ isActive: true }).lean();

    return (
        <main className="min-h-screen bg-stone-950 px-4 py-8 md:px-8">
            <div className="container mx-auto">
                <h1 className="text-3xl font-extrabold uppercase tracking-widest text-white mb-8">
                    {t('products')}
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {products.map((product: any) => (
                        <Link key={product._id} href={`/products/${product.slug}`} className="group block">
                            <div className="aspect-square bg-stone-900 border border-stone-800 rounded-sm overflow-hidden relative mb-4">
                                {product.images[0] ? (
                                    <img src={product.images[0]} alt="Product" className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-stone-700">No Image</div>
                                )}
                            </div>
                            <h2 className="text-sm font-semibold text-stone-200 group-hover:text-white transition-colors">
                                {product.name[locale] || product.name['en']}
                            </h2>
                            <p className="text-stone-400 mt-1">{product.basePrice} ₺</p>
                        </Link>
                    ))}
                    {products.length === 0 && (
                        <div className="col-span-full py-20 text-center text-stone-500">
                            No products found.
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
