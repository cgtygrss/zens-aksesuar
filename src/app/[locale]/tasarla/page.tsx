'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Plus, X, ShoppingBag, AlertCircle, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc/client';
import { formatPrice } from '@/lib/utils';
import { useBuilderStore } from '@/stores/builder';
import { useCartStore } from '@/stores/cart';
import type { JewelryTypeData, MaterialData, ProductForSlot } from '@/types/builder';

export default function BuilderPage() {
  const { locale } = useParams<{ locale: string }>();
  const {
    jewelryType,
    slots,
    selectedSlotId,
    material,
    isValid,
    issues,
    recommendations,
    setJewelryType,
    selectSlot,
    setSlotProduct,
    removeSlotProduct,
    setMaterial,
    setValidation,
    getTotalPrice,
    getSelectedProductIds,
    isComplete,
    reset,
  } = useBuilderStore();

  const { addItem, openCart } = useCartStore();

  const t = locale === 'tr' ? {
    title: 'Takı Tasarla',
    subtitle: 'Modüler parçaları birleştirerek kendi takını oluştur',
    selectType: 'Takı Türünü Seç',
    selectSlot: 'Slot Seç',
    selectProduct: 'Parça Seç',
    selectedProducts: 'Seçilen Parçalar',
    summary: 'Özet',
    total: 'Toplam',
    addToCart: 'Sepete Ekle',
    reset: 'Sıfırla',
    noSlotSelected: 'Bir slot seçin',
    noProductsAvailable: 'Uygun ürün bulunamadı',
    compatibilityIssues: 'Uyumluluk Sorunları',
    recommendations: 'Öneriler',
    required: 'Zorunlu',
    optional: 'Opsiyonel',
    empty: 'Boş',
    remove: 'Kaldır',
    completeSelection: 'Tüm zorunlu slotları doldurun',
    materials: 'Malzeme',
  } : {
    title: 'Design Jewelry',
    subtitle: 'Create your own jewelry by combining modular parts',
    selectType: 'Select Jewelry Type',
    selectSlot: 'Select Slot',
    selectProduct: 'Select Part',
    selectedProducts: 'Selected Parts',
    summary: 'Summary',
    total: 'Total',
    addToCart: 'Add to Cart',
    reset: 'Reset',
    noSlotSelected: 'Select a slot',
    noProductsAvailable: 'No products available',
    compatibilityIssues: 'Compatibility Issues',
    recommendations: 'Recommendations',
    required: 'Required',
    optional: 'Optional',
    empty: 'Empty',
    remove: 'Remove',
    completeSelection: 'Fill all required slots',
    materials: 'Material',
  };

  // Fetch jewelry types
  const { data: jewelryTypes } = trpc.builder.getJewelryTypes.useQuery({
    locale: locale as 'tr' | 'en',
  });

  // Fetch products for selected slot
  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const { data: slotProducts } = trpc.builder.getProductsForSlot.useQuery(
    { slotType: selectedSlot?.type || '', locale: locale as 'tr' | 'en' },
    { enabled: !!selectedSlot?.type }
  );

  // Fetch materials
  const { data: materials } = trpc.builder.getMaterials.useQuery({
    locale: locale as 'tr' | 'en',
  });

  // Check compatibility
  const selectedProductIds = getSelectedProductIds();
  const { data: compatibilityResult } = trpc.builder.checkCompatibility.useQuery(
    { selectedProductIds, materialCode: material?.code },
    { enabled: selectedProductIds.length > 0 }
  );

  // Update validation state when compatibility changes
  useEffect(() => {
    if (compatibilityResult) {
      setValidation(
        compatibilityResult.isValid,
        compatibilityResult.issues,
        compatibilityResult.recommendations
      );
    }
  }, [compatibilityResult, setValidation]);

  const handleAddToCart = () => {
    if (!jewelryType || !isComplete()) return;

    // For now, add individual items - could create a bundle in the future
    slots.forEach((slot) => {
      if (slot.product && slot.variant) {
        addItem({
          variantId: slot.variant._id,
          productId: slot.product._id,
          slug: slot.product.slug,
          name: slot.product.name,
          sku: slot.variant.sku,
          price: slot.variant.price,
          quantity: 1,
          image: slot.product.image,
          isBundle: true,
          bundleData: {
            baseProductId: slots[0].product?._id || '',
            componentIds: slots.slice(1).filter((s) => s.product).map((s) => s.product!._id),
            jewelryTypeId: jewelryType._id,
          },
        });
      }
    });

    openCart();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground mt-1">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel - Type & Slot Selection */}
        <div className="lg:col-span-3 space-y-6">
          {/* Jewelry Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t.selectType}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {jewelryTypes?.map((type: JewelryTypeData) => (
                <button
                  key={type._id}
                  onClick={() => setJewelryType(type as typeof jewelryType)}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    jewelryType?._id === type._id
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {type.icon && <span className="text-2xl">{type.icon}</span>}
                    <div>
                      <div className="font-medium">{type.name}</div>
                      {type.description && (
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Slot Selection */}
          {jewelryType && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.selectSlot}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {slots.map((slot) => {
                  const jewelryTypeSlot = jewelryType.slots.find((s) => s.id === slot.id);
                  const isRequired = jewelryTypeSlot?.required;

                  return (
                    <button
                      key={slot.id}
                      onClick={() => selectSlot(slot.id)}
                      className={`w-full p-3 rounded-lg border text-left transition-colors ${
                        selectedSlotId === slot.id
                          ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {slot.name}
                            <Badge variant={isRequired ? 'default' : 'outline'} className="text-xs">
                              {isRequired ? t.required : t.optional}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {slot.product ? slot.product.name : t.empty}
                          </div>
                        </div>
                        {slot.product ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Plus className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Material Selection */}
          {jewelryType && materials && materials.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.materials}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {materials.map((mat: MaterialData) => (
                  <button
                    key={mat._id}
                    onClick={() => setMaterial(mat as typeof material)}
                    className={`w-full p-3 rounded-lg border text-left transition-colors ${
                      material?.code === mat.code
                        ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                        : 'border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {mat.color && (
                        <div
                          className="w-6 h-6 rounded-full border"
                          style={{ backgroundColor: mat.color }}
                        />
                      )}
                      <div className="font-medium">{mat.name}</div>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Center Panel - Preview & Product Selection */}
        <div className="lg:col-span-6 space-y-6">
          {/* Preview Area */}
          <Card className="aspect-square">
            <CardContent className="h-full flex items-center justify-center">
              {!jewelryType ? (
                <p className="text-muted-foreground">{t.selectType}</p>
              ) : (
                <div className="text-center">
                  <div className="w-64 h-64 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {/* Preview visualization would go here */}
                    <span className="text-zinc-400">Preview</span>
                  </div>
                  <p className="font-medium">{jewelryType.name}</p>
                  <p className="text-2xl font-bold text-[#D4AF37] mt-2">
                    {formatPrice(getTotalPrice(), locale)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Selection for Slot */}
          {selectedSlot && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {t.selectProduct}: {selectedSlot.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!slotProducts?.length ? (
                  <p className="text-muted-foreground text-center py-8">
                    {t.noProductsAvailable}
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {slotProducts.map((product: ProductForSlot) => (
                      <button
                        key={product._id}
                        onClick={() =>
                          setSlotProduct(
                            selectedSlotId!,
                            {
                              _id: product._id,
                              slug: product.slug,
                              name: product.name,
                              price: product.price,
                            },
                            {
                              _id: product._id,
                              sku: product.sku,
                              price: product.price,
                            }
                          )
                        }
                        className={`p-3 rounded-lg border transition-colors ${
                          selectedSlot.product?._id === product._id
                            ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="aspect-square bg-zinc-100 rounded-md mb-2" />
                        <div className="text-sm font-medium line-clamp-2">{product.name}</div>
                        <div className="text-sm text-[#D4AF37] font-semibold">
                          {formatPrice(product.price, locale)}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Summary */}
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t.summary}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selected Products */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">
                  {t.selectedProducts}
                </h4>
                <AnimatePresence>
                  {slots
                    .filter((s) => s.product)
                    .map((slot) => (
                      <motion.div
                        key={slot.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center justify-between p-2 bg-zinc-50 rounded"
                      >
                        <div>
                          <div className="text-sm font-medium">{slot.product!.name}</div>
                          <div className="text-xs text-muted-foreground">{slot.name}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {formatPrice(slot.variant?.price || 0, locale)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => removeSlotProduct(slot.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>

              {/* Compatibility Issues */}
              {issues.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-red-600 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    {t.compatibilityIssues}
                  </h4>
                  {issues.map((issue, idx) => (
                    <div key={idx} className="text-xs text-red-600 p-2 bg-red-50 rounded">
                      {issue.message}
                    </div>
                  ))}
                </div>
              )}

              {/* Recommendations */}
              {recommendations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-amber-600 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    {t.recommendations}
                  </h4>
                  {recommendations.map((rec, idx) => (
                    <div key={idx} className="text-xs text-amber-600 p-2 bg-amber-50 rounded">
                      {rec.message}
                    </div>
                  ))}
                </div>
              )}

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{t.total}</span>
                  <span className="text-xl font-bold text-[#D4AF37]">
                    {formatPrice(getTotalPrice(), locale)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  size="lg"
                  variant="gold"
                  className="w-full"
                  disabled={!isValid || !isComplete()}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  {isComplete() ? t.addToCart : t.completeSelection}
                </Button>
                <Button variant="outline" className="w-full" onClick={reset}>
                  {t.reset}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
