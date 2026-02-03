# Zens Aksesuar - Jewelry Builder Logic

## 🎯 Overview

The Jewelry Builder is the core differentiating feature of Zens Aksesuar. It allows customers to create custom jewelry by combining compatible parts in a step-by-step, visual interface.

---

## 🎨 Builder Concept

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              JEWELRY BUILDER                                         │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  ┌─────────────────────────┐    ┌─────────────────────────────────────────────────┐ │
│  │                         │    │                                                 │ │
│  │    JEWELRY PREVIEW      │    │              PART SELECTION                     │ │
│  │                         │    │                                                 │ │
│  │      [Live Canvas]      │    │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐       │ │
│  │                         │    │  │Chain│ │Pend.│ │Charm│ │Clasp│ │Bead │       │ │
│  │         🔗💎✨           │    │  └──┬──┘ └─────┘ └─────┘ └─────┘ └─────┘       │ │
│  │                         │    │     │ Selected                                  │ │
│  │                         │    │     ▼                                           │ │
│  │                         │    │  ┌─────────────────────────────────────────┐   │ │
│  │                         │    │  │ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │   │ │
│  │                         │    │  │ │ A │ │ B │ │ C │ │ D │ │ E │ │ F │   │   │ │
│  │                         │    │  │ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘   │   │ │
│  │                         │    │  │         Available Chains               │   │ │
│  │                         │    │  └─────────────────────────────────────────┘   │ │
│  │                         │    │                                                 │ │
│  └─────────────────────────┘    └─────────────────────────────────────────────────┘ │
│                                                                                      │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐│
│  │ Summary: Chain (₺350) + Pendant (₺280) = ₺630          [Add to Cart]           ││
│  └─────────────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Jewelry Types & Slots

### Slot Configuration

Each jewelry type has a specific set of slots that can/must be filled:

```typescript
// types/jewelry.ts

export type SlotType = 
  | 'chain'
  | 'pendant'
  | 'charm'
  | 'clasp'
  | 'connector'
  | 'bead'
  | 'spacer'
  | 'extension';

export interface SlotConfig {
  type: SlotType;
  required: boolean;
  maxQuantity: number;        // How many parts can fill this slot
  position: number;           // Order in the UI
  labelEn: string;
  labelTr: string;
  descriptionEn: string;
  descriptionTr: string;
}

export interface JewelryTypeConfig {
  id: string;
  slug: string;
  nameEn: string;
  nameTr: string;
  slots: SlotConfig[];
  basePreviewImage: string;   // Empty jewelry base image
  previewDimensions: {
    width: number;
    height: number;
  };
}
```

### Sample Jewelry Type Configurations

```typescript
const jewelryTypes: JewelryTypeConfig[] = [
  {
    id: 'necklace',
    slug: 'kolye',
    nameEn: 'Necklace',
    nameTr: 'Kolye',
    slots: [
      {
        type: 'chain',
        required: true,
        maxQuantity: 1,
        position: 1,
        labelEn: 'Chain',
        labelTr: 'Zincir',
        descriptionEn: 'Choose your chain style and length',
        descriptionTr: 'Zincir stilinizi ve uzunluğunuzu seçin'
      },
      {
        type: 'pendant',
        required: false,
        maxQuantity: 1,
        position: 2,
        labelEn: 'Pendant',
        labelTr: 'Kolye Ucu',
        descriptionEn: 'Add a beautiful pendant',
        descriptionTr: 'Güzel bir kolye ucu ekleyin'
      },
      {
        type: 'charm',
        required: false,
        maxQuantity: 5,
        position: 3,
        labelEn: 'Charms',
        labelTr: 'Şanslar',
        descriptionEn: 'Add up to 5 charms',
        descriptionTr: 'En fazla 5 şans ekleyin'
      },
      {
        type: 'clasp',
        required: true,
        maxQuantity: 1,
        position: 4,
        labelEn: 'Clasp',
        labelTr: 'Kilit',
        descriptionEn: 'Choose your clasp type',
        descriptionTr: 'Kilit tipinizi seçin'
      }
    ],
    basePreviewImage: '/images/builder/necklace-base.png',
    previewDimensions: { width: 400, height: 500 }
  },
  
  {
    id: 'bracelet',
    slug: 'bileklik',
    nameEn: 'Bracelet',
    nameTr: 'Bileklik',
    slots: [
      {
        type: 'chain',
        required: true,
        maxQuantity: 1,
        position: 1,
        labelEn: 'Chain',
        labelTr: 'Zincir',
        descriptionEn: 'Choose your bracelet chain',
        descriptionTr: 'Bileklik zincirinizi seçin'
      },
      {
        type: 'charm',
        required: false,
        maxQuantity: 7,
        position: 2,
        labelEn: 'Charms',
        labelTr: 'Şanslar',
        descriptionEn: 'Add up to 7 charms',
        descriptionTr: 'En fazla 7 şans ekleyin'
      },
      {
        type: 'clasp',
        required: true,
        maxQuantity: 1,
        position: 3,
        labelEn: 'Clasp',
        labelTr: 'Kilit',
        descriptionEn: 'Choose your clasp',
        descriptionTr: 'Kilidinizi seçin'
      },
      {
        type: 'extension',
        required: false,
        maxQuantity: 1,
        position: 4,
        labelEn: 'Extension Chain',
        labelTr: 'Uzatma Zinciri',
        descriptionEn: 'Add an adjustable extension',
        descriptionTr: 'Ayarlanabilir uzatma ekleyin'
      }
    ],
    basePreviewImage: '/images/builder/bracelet-base.png',
    previewDimensions: { width: 500, height: 300 }
  },

  {
    id: 'anklet',
    slug: 'halhal',
    nameEn: 'Anklet',
    nameTr: 'Halhal',
    slots: [
      {
        type: 'chain',
        required: true,
        maxQuantity: 1,
        position: 1,
        labelEn: 'Chain',
        labelTr: 'Zincir',
        descriptionEn: 'Choose your anklet chain',
        descriptionTr: 'Halhal zincirinizi seçin'
      },
      {
        type: 'charm',
        required: false,
        maxQuantity: 3,
        position: 2,
        labelEn: 'Charms',
        labelTr: 'Şanslar',
        descriptionEn: 'Add up to 3 charms',
        descriptionTr: 'En fazla 3 şans ekleyin'
      },
      {
        type: 'clasp',
        required: true,
        maxQuantity: 1,
        position: 3,
        labelEn: 'Clasp',
        labelTr: 'Kilit',
        descriptionEn: 'Choose your clasp',
        descriptionTr: 'Kilidinizi seçin'
      }
    ],
    basePreviewImage: '/images/builder/anklet-base.png',
    previewDimensions: { width: 500, height: 250 }
  }
];
```

---

## 🔗 Compatibility Engine

### Rule Types

```typescript
enum RuleType {
  INCOMPATIBLE = 'INCOMPATIBLE',  // These items cannot be used together
  REQUIRES = 'REQUIRES',           // If A is selected, B must also be selected
  RECOMMENDED = 'RECOMMENDED'      // Suggest B when A is selected
}

enum MatchType {
  PRODUCT = 'PRODUCT',      // Specific product
  CATEGORY = 'CATEGORY',    // All products in category
  TAG = 'TAG',              // All products with tag
  MATERIAL = 'MATERIAL',    // All products with material
  SLOT = 'SLOT'             // All products of slot type
}

interface CompatibilityRule {
  id: string;
  name: string;
  description?: string;
  ruleType: RuleType;
  priority: number;
  isActive: boolean;
  
  sourceType: MatchType;
  sourceId: string;
  targetType: MatchType;
  targetId: string;
  
  messageEn?: string;  // "Gold chains work best with gold clasps"
  messageTr?: string;
}
```

### Sample Rules

```typescript
const compatibilityRules: CompatibilityRule[] = [
  // INCOMPATIBLE: Different metals
  {
    id: 'rule-1',
    name: 'Gold-Silver Incompatibility',
    ruleType: 'INCOMPATIBLE',
    priority: 100,
    isActive: true,
    sourceType: 'MATERIAL',
    sourceId: 'gold',
    targetType: 'MATERIAL',
    targetId: 'silver',
    messageEn: 'Gold and silver items cannot be combined',
    messageTr: 'Altın ve gümüş ürünler birleştirilemez'
  },
  
  // INCOMPATIBLE: Size mismatch
  {
    id: 'rule-2',
    name: 'Large Pendant - Thin Chain',
    ruleType: 'INCOMPATIBLE',
    priority: 90,
    isActive: true,
    sourceType: 'TAG',
    sourceId: 'large-pendant',
    targetType: 'TAG',
    targetId: 'thin-chain',
    messageEn: 'Large pendants require a thicker chain',
    messageTr: 'Büyük kolye uçları daha kalın bir zincir gerektirir'
  },
  
  // REQUIRES: Specific combinations
  {
    id: 'rule-3',
    name: 'Heavy Charm Requires Strong Clasp',
    ruleType: 'REQUIRES',
    priority: 80,
    isActive: true,
    sourceType: 'TAG',
    sourceId: 'heavy-charm',
    targetType: 'CATEGORY',
    targetId: 'reinforced-clasps',
    messageEn: 'Heavy charms require a reinforced clasp',
    messageTr: 'Ağır şanslar güçlendirilmiş kilit gerektirir'
  },
  
  // RECOMMENDED: Suggestions
  {
    id: 'rule-4',
    name: 'Rose Gold Matching',
    ruleType: 'RECOMMENDED',
    priority: 50,
    isActive: true,
    sourceType: 'MATERIAL',
    sourceId: 'rose-gold',
    targetType: 'MATERIAL',
    targetId: 'rose-gold',
    messageEn: 'Rose gold pieces look beautiful together',
    messageTr: 'Rose altın parçalar birlikte güzel görünür'
  }
];
```

### Compatibility Engine Implementation

```typescript
// services/compatibility/engine.ts

import { CompatibilityRule, Product, ProductVariant } from '@/models';

interface CompatibilityResult {
  isCompatible: boolean;
  blockedBy?: typeof CompatibilityRule[];
  requiredItems?: string[];
  recommendations?: string[];
  messages: { en: string; tr: string }[];
}

interface BuildState {
  jewelryTypeId: string;
  selectedItems: Map<string, {
    product: typeof Product;
    variant: typeof ProductVariant;
    slotType: string;
    quantity: number;
  }>;
}

export class CompatibilityEngine {
  private rules: typeof CompatibilityRule[] = [];
  private rulesLoaded = false;

  /**
   * Load all active rules from database (cached)
   */
  async loadRules(): Promise<void> {
    if (this.rulesLoaded) return;
    
    this.rules = await CompatibilityRule.find({ isActive: true })
      .sort({ priority: -1 });
    
    this.rulesLoaded = true;
  }

  /**
   * Check if a product can be added to the current build
   */
  async canAddProduct(
    product: Product,
    variant: ProductVariant,
    buildState: BuildState
  ): Promise<CompatibilityResult> {
    await this.loadRules();
    
    const result: CompatibilityResult = {
      isCompatible: true,
      blockedBy: [],
      requiredItems: [],
      recommendations: [],
      messages: []
    };
    
    // Get all product identifiers for matching
    const productIdentifiers = {
      productId: product.id,
      categoryId: product.categoryId,
      tags: product.tags,
      materialId: variant.materialId,
      slotType: product.slotType
    };
    
    // Check each selected item against rules
    for (const [itemId, selectedItem] of buildState.selectedItems) {
      const selectedIdentifiers = {
        productId: selectedItem.product.id,
        categoryId: selectedItem.product.categoryId,
        tags: selectedItem.product.tags,
        materialId: selectedItem.variant.materialId,
        slotType: selectedItem.product.slotType
      };
      
      // Check INCOMPATIBLE rules
      for (const rule of this.rules.filter(r => r.ruleType === 'INCOMPATIBLE')) {
        if (this.matchesRule(rule, productIdentifiers, selectedIdentifiers)) {
          result.isCompatible = false;
          result.blockedBy!.push(rule);
          result.messages.push({
            en: rule.messageEn || 'These items are not compatible',
            tr: rule.messageTr || 'Bu ürünler uyumlu değil'
          });
        }
      }
      
      // Check REQUIRES rules
      for (const rule of this.rules.filter(r => r.ruleType === 'REQUIRES')) {
        if (this.matchesSource(rule, productIdentifiers)) {
          const requirementMet = this.checkRequirementMet(
            rule,
            buildState.selectedItems
          );
          if (!requirementMet) {
            result.requiredItems!.push(rule.targetId);
            result.messages.push({
              en: rule.messageEn || 'This item requires additional parts',
              tr: rule.messageTr || 'Bu ürün ek parçalar gerektirir'
            });
          }
        }
      }
      
      // Check RECOMMENDED rules
      for (const rule of this.rules.filter(r => r.ruleType === 'RECOMMENDED')) {
        if (this.matchesSource(rule, selectedIdentifiers)) {
          if (this.matchesTarget(rule, productIdentifiers)) {
            result.recommendations!.push(rule.targetId);
          }
        }
      }
    }
    
    return result;
  }

  /**
   * Get all compatible products for a specific slot
   */
  async getCompatibleProducts(
    slotType: string,
    buildState: BuildState
  ): Promise<{ product: typeof Product; variant: typeof ProductVariant; compatibility: CompatibilityResult }[]> {
    await this.loadRules();
    
    // Get all products for this slot with available variants
    const products = await Product.find({
      slotType: slotType,
      isActive: true
    }).populate({
      path: 'variants',
      match: { isActive: true, stock: { $gt: 0 } }
    });
    
    const results = [];
    
    for (const product of products) {
      for (const variant of product.variants) {
        const compatibility = await this.canAddProduct(product, variant, buildState);
        results.push({ product, variant, compatibility });
      }
    }
    
    // Sort: compatible first, then by recommendations
    return results.sort((a, b) => {
      if (a.compatibility.isCompatible !== b.compatibility.isCompatible) {
        return a.compatibility.isCompatible ? -1 : 1;
      }
      return (b.compatibility.recommendations?.length || 0) - 
             (a.compatibility.recommendations?.length || 0);
    });
  }

  /**
   * Validate a complete build before adding to cart
   */
  async validateBuild(buildState: BuildState): Promise<{
    isValid: boolean;
    errors: { en: string; tr: string }[];
    warnings: { en: string; tr: string }[];
  }> {
    const errors: { en: string; tr: string }[] = [];
    const warnings: { en: string; tr: string }[] = [];
    
    // Get jewelry type configuration
    const jewelryType = await JewelryType.findById(buildState.jewelryTypeId);
    
    if (!jewelryType) {
      errors.push({
        en: 'Invalid jewelry type',
        tr: 'Geçersiz takı tipi'
      });
      return { isValid: false, errors, warnings };
    }
    
    const slots = jewelryType.slots as any[];
    const requiredSlots = jewelryType.requiredSlots as string[];
    
    // Check required slots are filled
    for (const requiredSlot of requiredSlots) {
      const filled = [...buildState.selectedItems.values()].some(
        item => item.slotType === requiredSlot
      );
      if (!filled) {
        const slot = slots.find((s: any) => s.type === requiredSlot);
        errors.push({
          en: `Please select a ${slot?.labelEn || requiredSlot}`,
          tr: `Lütfen bir ${slot?.labelTr || requiredSlot} seçin`
        });
      }
    }
    
    // Check all items are still compatible with each other
    for (const [itemId, item] of buildState.selectedItems) {
      // Create a temporary build state without this item
      const tempState = new Map(buildState.selectedItems);
      tempState.delete(itemId);
      
      const compatibility = await this.canAddProduct(
        item.product,
        item.variant,
        { ...buildState, selectedItems: tempState }
      );
      
      if (!compatibility.isCompatible) {
        errors.push(...compatibility.messages);
      }
    }
    
    // Check stock availability
    for (const [itemId, item] of buildState.selectedItems) {
      const currentStock = await ProductVariant.findById(item.variant.id)
        .select('stock reservedStock');
      
      const availableStock = (currentStock?.stock || 0) - (currentStock?.reservedStock || 0);
      if (availableStock < item.quantity) {
        errors.push({
          en: `${item.product.nameEn} is out of stock`,
          tr: `${item.product.nameTr} stokta yok`
        });
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Helper methods
  private matchesRule(
    rule: CompatibilityRule,
    product: any,
    selected: any
  ): boolean {
    const sourceMatches = this.matchesType(rule.sourceType, rule.sourceId, product);
    const targetMatches = this.matchesType(rule.targetType, rule.targetId, selected);
    
    return (sourceMatches && targetMatches) || 
           (this.matchesType(rule.sourceType, rule.sourceId, selected) && 
            this.matchesType(rule.targetType, rule.targetId, product));
  }

  private matchesSource(rule: CompatibilityRule, identifiers: any): boolean {
    return this.matchesType(rule.sourceType, rule.sourceId, identifiers);
  }

  private matchesTarget(rule: CompatibilityRule, identifiers: any): boolean {
    return this.matchesType(rule.targetType, rule.targetId, identifiers);
  }

  private matchesType(type: string, id: string, identifiers: any): boolean {
    switch (type) {
      case 'PRODUCT':
        return identifiers.productId === id;
      case 'CATEGORY':
        return identifiers.categoryId === id;
      case 'TAG':
        return identifiers.tags?.includes(id);
      case 'MATERIAL':
        return identifiers.materialId === id;
      case 'SLOT':
        return identifiers.slotType === id;
      default:
        return false;
    }
  }

  private checkRequirementMet(
    rule: CompatibilityRule,
    selectedItems: Map<string, any>
  ): boolean {
    for (const [id, item] of selectedItems) {
      if (this.matchesTarget(rule, {
        productId: item.product.id,
        categoryId: item.product.categoryId,
        tags: item.product.tags,
        materialId: item.variant.materialId,
        slotType: item.product.slotType
      })) {
        return true;
      }
    }
    return false;
  }
}

export const compatibilityEngine = new CompatibilityEngine();
```

---

## 🎨 Preview Canvas Rendering

### Canvas Layer Structure

```typescript
// components/builder/PreviewCanvas.tsx

interface CanvasLayer {
  id: string;
  slotType: string;
  imageUrl: string;
  position: { x: number; y: number };
  scale: number;
  rotation: number;
  zIndex: number;
  opacity: number;
}

interface PreviewCanvasProps {
  jewelryType: JewelryTypeConfig;
  selectedItems: Map<string, SelectedItem>;
  onLayerClick?: (layer: CanvasLayer) => void;
}
```

### Canvas Implementation

```typescript
'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function PreviewCanvas({ 
  jewelryType, 
  selectedItems 
}: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layers, setLayers] = useState<CanvasLayer[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Slot position mapping for each jewelry type
  const slotPositions: Record<string, Record<string, { x: number; y: number; scale: number; zIndex: number }>> = {
    necklace: {
      chain: { x: 0.5, y: 0.3, scale: 1, zIndex: 1 },
      pendant: { x: 0.5, y: 0.6, scale: 0.8, zIndex: 2 },
      charm: { x: 0.5, y: 0.7, scale: 0.5, zIndex: 3 },
      clasp: { x: 0.5, y: 0.1, scale: 0.4, zIndex: 2 }
    },
    bracelet: {
      chain: { x: 0.5, y: 0.5, scale: 1, zIndex: 1 },
      charm: { x: 0.5, y: 0.5, scale: 0.4, zIndex: 2 },
      clasp: { x: 0.1, y: 0.5, scale: 0.5, zIndex: 2 }
    }
  };

  useEffect(() => {
    const newLayers: CanvasLayer[] = [];
    const positions = slotPositions[jewelryType.slug] || {};

    for (const [itemId, item] of selectedItems) {
      const pos = positions[item.slotType] || { x: 0.5, y: 0.5, scale: 1, zIndex: 1 };
      
      newLayers.push({
        id: itemId,
        slotType: item.slotType,
        imageUrl: item.variant.images[0] || item.product.images[0]?.url,
        position: { 
          x: pos.x * jewelryType.previewDimensions.width,
          y: pos.y * jewelryType.previewDimensions.height
        },
        scale: pos.scale,
        rotation: 0,
        zIndex: pos.zIndex,
        opacity: 1
      });
    }

    setLayers(newLayers.sort((a, b) => a.zIndex - b.zIndex));
  }, [selectedItems, jewelryType]);

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsLoading(true);

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw base image
    const baseImage = await loadImage(jewelryType.basePreviewImage);
    ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);

    // Draw each layer
    for (const layer of layers) {
      try {
        const img = await loadImage(layer.imageUrl);
        
        ctx.save();
        ctx.translate(layer.position.x, layer.position.y);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.scale(layer.scale, layer.scale);
        ctx.globalAlpha = layer.opacity;
        
        const drawWidth = img.width;
        const drawHeight = img.height;
        ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
        
        ctx.restore();
      } catch (error) {
        console.error(`Failed to load image for layer ${layer.id}`);
      }
    }

    setIsLoading(false);
  };

  useEffect(() => {
    renderCanvas();
  }, [layers]);

  return (
    <div className="relative aspect-square w-full max-w-[400px] mx-auto">
      {/* Canvas for final render */}
      <canvas
        ref={canvasRef}
        width={jewelryType.previewDimensions.width}
        height={jewelryType.previewDimensions.height}
        className="w-full h-full object-contain rounded-2xl bg-cream-50 shadow-soft"
      />

      {/* Loading overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-2xl"
          >
            <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Utility function to load images
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
```

---

## 📦 Builder State Management

```typescript
// stores/builderStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IProduct, IProductVariant, IJewelryType } from '@/models';

interface SelectedItem {
  product: IProduct;
  variant: IProductVariant;
  slotType: string;
  quantity: number;
}

interface BuilderState {
  // Current jewelry type
  jewelryType: IJewelryType | null;
  
  // Selected items by slot
  selectedItems: Map<string, SelectedItem>;
  
  // UI state
  activeSlot: string | null;
  isPreviewMode: boolean;
  
  // Computed values
  subtotal: number;
  itemCount: number;
  
  // Actions
  setJewelryType: (type: JewelryType) => void;
  selectItem: (item: SelectedItem) => void;
  removeItem: (slotType: string, itemId?: string) => void;
  clearBuild: () => void;
  setActiveSlot: (slot: string | null) => void;
  togglePreviewMode: () => void;
  getBuildForCart: () => CartBundleData;
}

interface CartBundleData {
  jewelryTypeId: string;
  jewelryTypeName: string;
  parts: {
    productId: string;
    variantId: string;
    productName: string;
    variantName: string | null;
    slotType: string;
    quantity: number;
    price: number;
  }[];
  totalPrice: number;
  previewImage?: string;
}

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set, get) => ({
      jewelryType: null,
      selectedItems: new Map(),
      activeSlot: null,
      isPreviewMode: false,
      subtotal: 0,
      itemCount: 0,

      setJewelryType: (type) => {
        set({
          jewelryType: type,
          selectedItems: new Map(),
          activeSlot: null,
          subtotal: 0,
          itemCount: 0
        });
      },

      selectItem: (item) => {
        const { selectedItems, jewelryType } = get();
        const newItems = new Map(selectedItems);
        
        // Get slot config to check maxQuantity
        const slotConfig = (jewelryType?.slots as any[])?.find(
          s => s.type === item.slotType
        );
        
        const existingItems = [...newItems.values()].filter(
          i => i.slotType === item.slotType
        );
        
        if (slotConfig?.maxQuantity === 1) {
          // Replace existing item in this slot
          for (const [key, existingItem] of newItems) {
            if (existingItem.slotType === item.slotType) {
              newItems.delete(key);
            }
          }
        } else if (existingItems.length >= (slotConfig?.maxQuantity || 1)) {
          // Max reached, don't add
          return;
        }
        
        // Add new item
        const key = `${item.slotType}-${item.variant.id}`;
        newItems.set(key, item);
        
        // Calculate new subtotal
        const subtotal = [...newItems.values()].reduce(
          (sum, i) => sum + Number(i.variant.priceTRY) * i.quantity,
          0
        );
        
        set({
          selectedItems: newItems,
          subtotal,
          itemCount: newItems.size
        });
      },

      removeItem: (slotType, itemId) => {
        const { selectedItems } = get();
        const newItems = new Map(selectedItems);
        
        if (itemId) {
          newItems.delete(`${slotType}-${itemId}`);
        } else {
          // Remove all items in this slot
          for (const [key] of newItems) {
            if (key.startsWith(`${slotType}-`)) {
              newItems.delete(key);
            }
          }
        }
        
        const subtotal = [...newItems.values()].reduce(
          (sum, i) => sum + Number(i.variant.priceTRY) * i.quantity,
          0
        );
        
        set({
          selectedItems: newItems,
          subtotal,
          itemCount: newItems.size
        });
      },

      clearBuild: () => {
        set({
          selectedItems: new Map(),
          activeSlot: null,
          subtotal: 0,
          itemCount: 0
        });
      },

      setActiveSlot: (slot) => {
        set({ activeSlot: slot });
      },

      togglePreviewMode: () => {
        set(state => ({ isPreviewMode: !state.isPreviewMode }));
      },

      getBuildForCart: () => {
        const { jewelryType, selectedItems, subtotal } = get();
        
        if (!jewelryType) {
          throw new Error('No jewelry type selected');
        }
        
        return {
          jewelryTypeId: jewelryType.id,
          jewelryTypeName: jewelryType.nameTr, // Or nameEn based on locale
          parts: [...selectedItems.values()].map(item => ({
            productId: item.product.id,
            variantId: item.variant.id,
            productName: item.product.nameTr,
            variantName: item.variant.nameTr,
            slotType: item.slotType,
            quantity: item.quantity,
            price: Number(item.variant.priceTRY)
          })),
          totalPrice: subtotal
        };
      }
    }),
    {
      name: 'zens-builder',
      partialize: (state) => ({
        jewelryType: state.jewelryType,
        selectedItems: [...state.selectedItems.entries()],
        subtotal: state.subtotal,
        itemCount: state.itemCount
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.selectedItems) {
          state.selectedItems = new Map(state.selectedItems as any);
        }
      }
    }
  )
);
```

---

## 🔄 Builder User Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           BUILDER USER FLOW                                          │
└─────────────────────────────────────────────────────────────────────────────────────┘

1. ENTRY POINT
   │
   ├── Homepage CTA "Design Your Jewelry"
   ├── Navigation "Builder"
   └── Product page "Customize"
   │
   ▼
2. SELECT JEWELRY TYPE
   │
   ├── Display options: Necklace, Bracelet, Anklet
   ├── Show slot requirements for each
   └── User selects type
   │
   ▼
3. STEP-BY-STEP SLOT FILLING
   │
   ├── Show first required slot (e.g., Chain)
   ├── Display compatible products for slot
   │   ├── In-stock items shown first
   │   ├── Incompatible items shown greyed out with reason
   │   └── Recommended items highlighted
   ├── User selects product/variant
   ├── Preview updates with animation
   └── Move to next slot
   │
   ▼
4. OPTIONAL ENHANCEMENTS
   │
   ├── Show optional slots (Charms, Extensions)
   ├── Allow skipping
   └── Allow adding multiple (up to max)
   │
   ▼
5. REVIEW & COMPLETE
   │
   ├── Show full preview
   ├── Display itemized summary
   ├── Show total price
   └── "Add to Cart" button
   │
   ▼
6. ADD TO CART
   │
   ├── Validate build (stock, compatibility)
   ├── Generate final preview image
   ├── Create bundle cart item
   └── Redirect to cart or continue shopping
```
