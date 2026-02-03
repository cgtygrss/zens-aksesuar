# Jewelry Builder System - Core Feature Design

## 🎯 Overview

The Jewelry Builder is the heart of Zens. It allows customers to visually create custom jewelry by selecting and combining compatible parts. This document details the complete technical and UX design.

---

## 🧩 Builder Concepts

### Part Types & Slots

```typescript
// Jewelry build types
type JewelryType = 'necklace' | 'bracelet' | 'earring' | 'ring';

// Each jewelry type has specific slots
const JEWELRY_SLOTS: Record<JewelryType, SlotConfig[]> = {
  necklace: [
    { id: 'chain', label: { tr: 'Zincir', en: 'Chain' }, required: true, max: 1 },
    { id: 'charm', label: { tr: 'Charm', en: 'Charm' }, required: false, max: 5 },
    { id: 'clasp', label: { tr: 'Kilit', en: 'Clasp' }, required: true, max: 1 },
    { id: 'connector', label: { tr: 'Bağlantı', en: 'Connector' }, required: false, max: 4 },
  ],
  bracelet: [
    { id: 'chain', label: { tr: 'Zincir', en: 'Chain' }, required: true, max: 1 },
    { id: 'charm', label: { tr: 'Charm', en: 'Charm' }, required: false, max: 3 },
    { id: 'clasp', label: { tr: 'Kilit', en: 'Clasp' }, required: true, max: 1 },
  ],
  earring: [
    { id: 'hook', label: { tr: 'Kanca', en: 'Hook' }, required: true, max: 1 },
    { id: 'drop', label: { tr: 'Sarkıt', en: 'Drop' }, required: false, max: 2 },
    { id: 'stud', label: { tr: 'Küpe Taşı', en: 'Stud' }, required: false, max: 1 },
  ],
  ring: [
    { id: 'band', label: { tr: 'Halka', en: 'Band' }, required: true, max: 1 },
    { id: 'stone', label: { tr: 'Taş', en: 'Stone' }, required: false, max: 1 },
    { id: 'setting', label: { tr: 'Montür', en: 'Setting' }, required: false, max: 1 },
  ],
};
```

---

## 🔄 Compatibility Engine

### Rule Processing Algorithm

```typescript
// packages/api/src/services/compatibilityEngine.ts

interface CompatibilityResult {
  isCompatible: boolean;
  reason?: string;
  suggestions?: Product[];
}

interface BuildState {
  jewelryType: JewelryType;
  selectedParts: Map<string, Product[]>; // slot -> products
}

class CompatibilityEngine {
  private rules: CompatibilityRule[];
  private groups: CompatibilityGroup[];

  constructor(rules: CompatibilityRule[], groups: CompatibilityGroup[]) {
    this.rules = rules.sort((a, b) => b.priority - a.priority);
    this.groups = groups;
  }

  /**
   * Check if a product can be added to the current build
   */
  async canAddProduct(
    product: Product,
    currentBuild: BuildState
  ): Promise<CompatibilityResult> {
    const selectedParts = Array.from(currentBuild.selectedParts.values()).flat();
    
    // Check against each selected part
    for (const selectedProduct of selectedParts) {
      const result = await this.checkPairCompatibility(selectedProduct, product);
      if (!result.isCompatible) {
        return result;
      }
    }

    return { isCompatible: true };
  }

  /**
   * Check compatibility between two products
   */
  private async checkPairCompatibility(
    source: Product,
    target: Product
  ): Promise<CompatibilityResult> {
    // Find applicable rules (sorted by priority)
    const applicableRules = this.rules.filter(rule => {
      // Match by part type
      const typeMatch = 
        rule.sourceTypeId === source.partTypeId &&
        rule.targetTypeId === target.partTypeId;
      
      if (!typeMatch) return false;

      // Check group constraints
      if (rule.groupId) {
        const groupMatch = 
          source.compatGroupId === rule.groupId ||
          target.compatGroupId === rule.groupId;
        if (!groupMatch) return false;
      }

      // Check additional conditions
      if (rule.conditions) {
        return this.evaluateConditions(rule.conditions, source, target);
      }

      return true;
    });

    // Process rules in priority order
    for (const rule of applicableRules) {
      switch (rule.ruleType) {
        case 'INCOMPATIBLE':
          return {
            isCompatible: false,
            reason: this.getMessage(rule.messageJson) || 
              'Bu parçalar birlikte kullanılamaz.',
          };
        
        case 'COMPATIBLE':
          return { isCompatible: true };
        
        case 'REQUIRED':
          // Will be checked in validateBuild
          continue;
      }
    }

    // Default: allow if no explicit rule
    return { isCompatible: true };
  }

  /**
   * Evaluate condition expressions
   */
  private evaluateConditions(
    conditions: Record<string, any>,
    source: Product,
    target: Product
  ): boolean {
    for (const [key, value] of Object.entries(conditions)) {
      switch (key) {
        case 'material':
          // Material compatibility check
          if (Array.isArray(value)) {
            if (!value.includes(source.material) && !value.includes(target.material)) {
              return false;
            }
          }
          break;
        
        case 'sameMaterial':
          if (value === true && source.material !== target.material) {
            return false;
          }
          break;
        
        case 'size':
          // Size compatibility (from compatGroup properties)
          const sourceSize = this.getGroupProperty(source.compatGroupId, 'size');
          const targetSize = this.getGroupProperty(target.compatGroupId, 'size');
          if (sourceSize !== targetSize) {
            return false;
          }
          break;
        
        case 'connectorType':
          // Connector type must match
          const sourceConnector = this.getGroupProperty(source.compatGroupId, 'connectorType');
          const targetConnector = this.getGroupProperty(target.compatGroupId, 'connectorType');
          if (sourceConnector !== targetConnector) {
            return false;
          }
          break;
      }
    }
    return true;
  }

  /**
   * Get all compatible products for a slot given current build
   */
  async getCompatibleProducts(
    currentBuild: BuildState,
    targetSlot: string,
    allProducts: Product[]
  ): Promise<Product[]> {
    const slotProducts = allProducts.filter(p => 
      p.partType.slot === targetSlot && 
      p.status === 'ACTIVE' &&
      p.stockQuantity > 0
    );

    const compatible: Product[] = [];
    
    for (const product of slotProducts) {
      const result = await this.canAddProduct(product, currentBuild);
      if (result.isCompatible) {
        compatible.push(product);
      }
    }

    return compatible;
  }

  /**
   * Validate complete build before checkout
   */
  async validateBuild(build: BuildState): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];

    // 1. Check required slots
    const slotConfig = JEWELRY_SLOTS[build.jewelryType];
    for (const slot of slotConfig) {
      const selectedForSlot = build.selectedParts.get(slot.id) || [];
      
      if (slot.required && selectedForSlot.length === 0) {
        errors.push({
          type: 'MISSING_REQUIRED',
          slot: slot.id,
          message: `${slot.label.tr} seçilmesi zorunludur.`,
        });
      }

      if (selectedForSlot.length > slot.max) {
        errors.push({
          type: 'EXCEEDED_MAX',
          slot: slot.id,
          message: `En fazla ${slot.max} ${slot.label.tr.toLowerCase()} seçebilirsiniz.`,
        });
      }
    }

    // 2. Check cross-compatibility
    const allParts = Array.from(build.selectedParts.values()).flat();
    for (let i = 0; i < allParts.length; i++) {
      for (let j = i + 1; j < allParts.length; j++) {
        const result = await this.checkPairCompatibility(allParts[i], allParts[j]);
        if (!result.isCompatible) {
          errors.push({
            type: 'INCOMPATIBLE',
            parts: [allParts[i].id, allParts[j].id],
            message: result.reason,
          });
        }
      }
    }

    // 3. Check REQUIRED rules
    for (const part of allParts) {
      const requiredRules = this.rules.filter(r => 
        r.sourceTypeId === part.partTypeId && 
        r.ruleType === 'REQUIRED'
      );

      for (const rule of requiredRules) {
        const hasRequired = allParts.some(p => p.partTypeId === rule.targetTypeId);
        if (!hasRequired) {
          warnings.push(
            this.getMessage(rule.messageJson) ||
            `${part.partType.nameJson.tr} için önerilen parça eksik.`
          );
        }
      }
    }

    // 4. Check stock
    for (const part of allParts) {
      if (part.stockQuantity <= 0) {
        errors.push({
          type: 'OUT_OF_STOCK',
          productId: part.id,
          message: `${part.nameJson.tr} stokta yok.`,
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  private getMessage(json: any): string | undefined {
    if (!json) return undefined;
    return json.tr || json.en;
  }

  private getGroupProperty(groupId: string | null, property: string): any {
    if (!groupId) return null;
    const group = this.groups.find(g => g.id === groupId);
    return group?.properties?.[property];
  }
}
```

---

## 🖼️ Visual Preview System

### Image Compositing Architecture

```typescript
// packages/api/src/services/previewGenerator.ts

interface PreviewConfig {
  width: number;
  height: number;
  backgroundColor: string;
  format: 'png' | 'webp';
  quality: number;
}

interface PartLayer {
  productId: string;
  imageUrl: string;
  zIndex: number;
  position: { x: number; y: number };
  scale: number;
  rotation: number;
  anchor: { x: number; y: number };
}

class PreviewGenerator {
  private readonly defaultConfig: PreviewConfig = {
    width: 800,
    height: 800,
    backgroundColor: 'transparent',
    format: 'webp',
    quality: 90,
  };

  /**
   * Generate preview image from selected parts
   * Uses Sharp.js for server-side image processing
   */
  async generatePreview(
    parts: Product[],
    jewelryType: JewelryType,
    config: Partial<PreviewConfig> = {}
  ): Promise<string> {
    const finalConfig = { ...this.defaultConfig, ...config };
    
    // Sort parts by layer order
    const sortedParts = parts.sort((a, b) => 
      a.partType.layerOrder - b.partType.layerOrder
    );

    // Build layer stack
    const layers: PartLayer[] = sortedParts.map(part => ({
      productId: part.id,
      imageUrl: part.previewImage!,
      zIndex: part.partType.layerOrder,
      position: this.calculatePosition(part, jewelryType),
      scale: part.previewConfig?.scale || 1,
      rotation: part.previewConfig?.rotation || 0,
      anchor: part.partType.anchorPoint || { x: 0.5, y: 0.5 },
    }));

    // Compose image using Sharp
    const composedImage = await this.composeImage(layers, finalConfig);
    
    // Upload to S3 and return URL
    const url = await this.uploadToS3(composedImage, jewelryType);
    
    return url;
  }

  /**
   * Calculate part position based on jewelry type and slot
   */
  private calculatePosition(
    part: Product,
    jewelryType: JewelryType
  ): { x: number; y: number } {
    const slot = part.partType.slot;
    
    // Base positions for different jewelry types
    const positions: Record<JewelryType, Record<string, { x: number; y: number }>> = {
      necklace: {
        chain: { x: 400, y: 200 },
        charm: { x: 400, y: 500 },
        clasp: { x: 400, y: 100 },
        connector: { x: 400, y: 400 },
      },
      bracelet: {
        chain: { x: 400, y: 400 },
        charm: { x: 400, y: 400 },
        clasp: { x: 700, y: 400 },
      },
      earring: {
        hook: { x: 400, y: 100 },
        drop: { x: 400, y: 500 },
        stud: { x: 400, y: 300 },
      },
      ring: {
        band: { x: 400, y: 400 },
        stone: { x: 400, y: 300 },
        setting: { x: 400, y: 350 },
      },
    };

    // Apply product-specific offset
    const basePos = positions[jewelryType][slot] || { x: 400, y: 400 };
    const offset = part.previewConfig || { offsetX: 0, offsetY: 0 };

    return {
      x: basePos.x + (offset.offsetX || 0),
      y: basePos.y + (offset.offsetY || 0),
    };
  }

  /**
   * Compose layers into final image
   */
  private async composeImage(
    layers: PartLayer[],
    config: PreviewConfig
  ): Promise<Buffer> {
    const sharp = require('sharp');
    
    // Create base canvas
    let composite = sharp({
      create: {
        width: config.width,
        height: config.height,
        channels: 4,
        background: config.backgroundColor === 'transparent' 
          ? { r: 0, g: 0, b: 0, alpha: 0 }
          : config.backgroundColor,
      },
    });

    // Prepare composite operations
    const compositeOperations = await Promise.all(
      layers.map(async (layer) => {
        // Fetch and process layer image
        const response = await fetch(layer.imageUrl);
        const buffer = await response.arrayBuffer();
        
        let layerImage = sharp(Buffer.from(buffer));
        
        // Apply transformations
        if (layer.scale !== 1) {
          const metadata = await layerImage.metadata();
          layerImage = layerImage.resize({
            width: Math.round(metadata.width! * layer.scale),
            height: Math.round(metadata.height! * layer.scale),
          });
        }
        
        if (layer.rotation !== 0) {
          layerImage = layerImage.rotate(layer.rotation);
        }
        
        const processedBuffer = await layerImage.toBuffer();
        
        return {
          input: processedBuffer,
          left: Math.round(layer.position.x - (config.width * layer.anchor.x * layer.scale)),
          top: Math.round(layer.position.y - (config.height * layer.anchor.y * layer.scale)),
        };
      })
    );

    // Apply all layers
    composite = composite.composite(compositeOperations);

    // Output
    if (config.format === 'webp') {
      return composite.webp({ quality: config.quality }).toBuffer();
    }
    return composite.png().toBuffer();
  }

  /**
   * Upload to S3 with caching
   */
  private async uploadToS3(
    buffer: Buffer,
    jewelryType: JewelryType
  ): Promise<string> {
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
    
    const s3 = new S3Client({ region: process.env.AWS_REGION });
    
    const key = `previews/${jewelryType}/${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;
    
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000', // 1 year cache
    }));

    return `${process.env.CDN_URL}/${key}`;
  }
}
```

### Client-Side Real-Time Preview (Canvas)

```typescript
// apps/web/lib/builder/canvasPreview.ts

interface CanvasLayer {
  id: string;
  image: HTMLImageElement;
  zIndex: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
}

class BuilderCanvasPreview {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private layers: Map<string, CanvasLayer> = new Map();
  private imageCache: Map<string, HTMLImageElement> = new Map();
  private animationFrame: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.setupCanvas();
  }

  private setupCanvas() {
    // High DPI support
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
  }

  /**
   * Add or update a layer
   */
  async addLayer(
    productId: string,
    imageUrl: string,
    config: Partial<CanvasLayer>
  ): Promise<void> {
    // Load image with caching
    let image = this.imageCache.get(imageUrl);
    
    if (!image) {
      image = await this.loadImage(imageUrl);
      this.imageCache.set(imageUrl, image);
    }

    const layer: CanvasLayer = {
      id: productId,
      image,
      zIndex: config.zIndex || 0,
      x: config.x || this.canvas.width / 2,
      y: config.y || this.canvas.height / 2,
      scale: config.scale || 1,
      rotation: config.rotation || 0,
      opacity: config.opacity || 1,
    };

    this.layers.set(productId, layer);
    this.requestRender();
  }

  /**
   * Remove a layer with fade animation
   */
  async removeLayer(productId: string, animate = true): Promise<void> {
    const layer = this.layers.get(productId);
    if (!layer) return;

    if (animate) {
      await this.animateLayerOut(layer);
    }

    this.layers.delete(productId);
    this.requestRender();
  }

  /**
   * Load image with promise
   */
  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  /**
   * Request animation frame for smooth rendering
   */
  private requestRender() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.animationFrame = requestAnimationFrame(() => this.render());
  }

  /**
   * Main render loop
   */
  private render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Sort layers by z-index
    const sortedLayers = Array.from(this.layers.values())
      .sort((a, b) => a.zIndex - b.zIndex);

    // Draw each layer
    for (const layer of sortedLayers) {
      this.ctx.save();
      
      // Apply transformations
      this.ctx.globalAlpha = layer.opacity;
      this.ctx.translate(layer.x, layer.y);
      this.ctx.rotate((layer.rotation * Math.PI) / 180);
      this.ctx.scale(layer.scale, layer.scale);

      // Draw image centered
      const halfWidth = layer.image.width / 2;
      const halfHeight = layer.image.height / 2;
      this.ctx.drawImage(layer.image, -halfWidth, -halfHeight);

      this.ctx.restore();
    }

    this.animationFrame = null;
  }

  /**
   * Animate layer fade in
   */
  async animateLayerIn(productId: string): Promise<void> {
    const layer = this.layers.get(productId);
    if (!layer) return;

    layer.opacity = 0;
    layer.scale = 0.8;

    const duration = 300;
    const startTime = performance.now();

    return new Promise((resolve) => {
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out-cubic)
        const eased = 1 - Math.pow(1 - progress, 3);

        layer.opacity = eased;
        layer.scale = 0.8 + (0.2 * eased);
        
        this.requestRender();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(animate);
    });
  }

  /**
   * Animate layer fade out
   */
  private async animateLayerOut(layer: CanvasLayer): Promise<void> {
    const duration = 200;
    const startTime = performance.now();

    return new Promise((resolve) => {
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        layer.opacity = 1 - progress;
        layer.scale = 1 - (0.2 * progress);
        
        this.requestRender();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(animate);
    });
  }

  /**
   * Export canvas as image
   */
  toDataURL(format = 'image/png', quality = 0.9): string {
    return this.canvas.toDataURL(format, quality);
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.layers.clear();
    this.imageCache.clear();
  }
}
```

---

## 📱 Builder State Management

```typescript
// apps/web/stores/builderStore.ts

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface BuilderState {
  // Current build
  jewelryType: JewelryType | null;
  selectedParts: Map<string, Product[]>;
  currentStep: number;
  
  // UI state
  isLoading: boolean;
  previewUrl: string | null;
  compatibleParts: Product[];
  validationErrors: ValidationError[];
  
  // Pricing
  subtotal: number;
  
  // Actions
  setJewelryType: (type: JewelryType) => void;
  addPart: (slot: string, product: Product) => void;
  removePart: (slot: string, productId: string) => void;
  clearSlot: (slot: string) => void;
  resetBuild: () => void;
  
  // Async actions
  fetchCompatibleParts: (slot: string) => Promise<void>;
  generatePreview: () => Promise<void>;
  validateBuild: () => Promise<boolean>;
  addToCart: () => Promise<void>;
  saveBuild: (name: string) => Promise<void>;
}

export const useBuilderStore = create<BuilderState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        jewelryType: null,
        selectedParts: new Map(),
        currentStep: 0,
        isLoading: false,
        previewUrl: null,
        compatibleParts: [],
        validationErrors: [],
        subtotal: 0,

        // Set jewelry type
        setJewelryType: (type) => {
          set({
            jewelryType: type,
            selectedParts: new Map(),
            currentStep: 1,
            previewUrl: null,
            subtotal: 0,
          });
        },

        // Add part to build
        addPart: (slot, product) => {
          const { selectedParts } = get();
          const newParts = new Map(selectedParts);
          
          const slotParts = newParts.get(slot) || [];
          newParts.set(slot, [...slotParts, product]);
          
          const subtotal = Array.from(newParts.values())
            .flat()
            .reduce((sum, p) => sum + Number(p.price), 0);

          set({ selectedParts: newParts, subtotal });
          
          // Trigger preview regeneration
          get().generatePreview();
        },

        // Remove part from build
        removePart: (slot, productId) => {
          const { selectedParts } = get();
          const newParts = new Map(selectedParts);
          
          const slotParts = newParts.get(slot) || [];
          newParts.set(slot, slotParts.filter(p => p.id !== productId));
          
          const subtotal = Array.from(newParts.values())
            .flat()
            .reduce((sum, p) => sum + Number(p.price), 0);

          set({ selectedParts: newParts, subtotal });
          
          get().generatePreview();
        },

        // Clear all parts in a slot
        clearSlot: (slot) => {
          const { selectedParts } = get();
          const newParts = new Map(selectedParts);
          newParts.delete(slot);
          
          const subtotal = Array.from(newParts.values())
            .flat()
            .reduce((sum, p) => sum + Number(p.price), 0);

          set({ selectedParts: newParts, subtotal });
          get().generatePreview();
        },

        // Reset entire build
        resetBuild: () => {
          set({
            jewelryType: null,
            selectedParts: new Map(),
            currentStep: 0,
            previewUrl: null,
            compatibleParts: [],
            validationErrors: [],
            subtotal: 0,
          });
        },

        // Fetch compatible parts for a slot
        fetchCompatibleParts: async (slot) => {
          set({ isLoading: true });
          
          try {
            const { selectedParts } = get();
            const selectedIds = Array.from(selectedParts.values())
              .flat()
              .map(p => p.id);

            const result = await trpc.builder.getCompatibleParts.query({
              selectedPartIds: selectedIds,
              targetSlot: slot,
            });

            set({ compatibleParts: result, isLoading: false });
          } catch (error) {
            console.error('Failed to fetch compatible parts:', error);
            set({ isLoading: false });
          }
        },

        // Generate preview image
        generatePreview: async () => {
          const { selectedParts, jewelryType } = get();
          
          if (!jewelryType || selectedParts.size === 0) {
            set({ previewUrl: null });
            return;
          }

          set({ isLoading: true });

          try {
            const selectedIds = Array.from(selectedParts.values())
              .flat()
              .map(p => p.id);

            const result = await trpc.builder.generatePreview.mutate({
              selectedPartIds: selectedIds,
            });

            set({ previewUrl: result.url, isLoading: false });
          } catch (error) {
            console.error('Failed to generate preview:', error);
            set({ isLoading: false });
          }
        },

        // Validate complete build
        validateBuild: async () => {
          const { selectedParts, jewelryType } = get();
          
          if (!jewelryType) return false;

          try {
            const selectedIds = Array.from(selectedParts.values())
              .flat()
              .map(p => p.id);

            const result = await trpc.builder.validateBuild.query({
              selectedPartIds: selectedIds,
            });

            set({ validationErrors: result.errors });
            return result.isValid;
          } catch (error) {
            console.error('Validation failed:', error);
            return false;
          }
        },

        // Add build to cart
        addToCart: async () => {
          const { selectedParts, previewUrl, subtotal, jewelryType } = get();
          
          const isValid = await get().validateBuild();
          if (!isValid) return;

          const parts = Array.from(selectedParts.entries()).map(([slot, products]) => ({
            slot,
            products: products.map(p => ({
              id: p.id,
              name: p.nameJson,
              price: p.price,
            })),
          }));

          await trpc.cart.addBundle.mutate({
            jewelryType,
            parts,
            previewImage: previewUrl,
            totalPrice: subtotal,
          });

          // Reset after adding to cart
          get().resetBuild();
        },

        // Save build for later
        saveBuild: async (name) => {
          const { selectedParts, previewUrl, subtotal } = get();
          
          const parts = Array.from(selectedParts.values())
            .flat()
            .map(p => p.id);

          await trpc.builder.saveBuild.mutate({
            name,
            selectedPartIds: parts,
          });
        },
      }),
      {
        name: 'zens-builder',
        partialize: (state) => ({
          jewelryType: state.jewelryType,
          // Note: Map doesn't serialize well, handle separately
        }),
      }
    )
  )
);
```

---

## 🎨 Builder UI Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           STEP 1: CHOOSE TYPE                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                     │
│  │ 💍 Ring  │  │📿Necklace│  │ 📿Bracelet│  │ 💎Earring│                     │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                     │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          STEP 2-N: BUILD                                     │
│  ┌─────────────────────────────────┬───────────────────────────────────────┐│
│  │         PART SELECTOR           │            LIVE PREVIEW               ││
│  │  ┌───────────────────────────┐  │  ┌─────────────────────────────────┐  ││
│  │  │ Slot: [Chain] [Charm] ... │  │  │                                 │  ││
│  │  └───────────────────────────┘  │  │         ┌─────────┐             │  ││
│  │                                 │  │         │  Chain  │             │  ││
│  │  Compatible Parts:              │  │         │    +    │             │  ││
│  │  ┌─────┐ ┌─────┐ ┌─────┐       │  │         │  Charm  │             │  ││
│  │  │ P1  │ │ P2  │ │ P3  │       │  │         └─────────┘             │  ││
│  │  │ ✓   │ │ ✓   │ │ ✓   │       │  │                                 │  ││
│  │  └─────┘ └─────┘ └─────┘       │  │         Rotate | Zoom           │  ││
│  │  ┌─────┐ ┌─────┐ ┌─────┐       │  └─────────────────────────────────┘  ││
│  │  │ P4  │ │ P5  │ │ P6  │       │                                       ││
│  │  │ ✗   │ │ ✓   │ │ ✓   │       │  ┌─────────────────────────────────┐  ││
│  │  └─────┘ └─────┘ └─────┘       │  │ Selected Parts:                 │  ││
│  │                                 │  │ • Gold Chain - ₺599            │  ││
│  │  [Show All] [Filter by Price]  │  │ • Heart Charm - ₺299           │  ││
│  │                                 │  │ • Lobster Clasp - ₺149         │  ││
│  └─────────────────────────────────┤  │                                 │  ││
│                                    │  │ Subtotal: ₺1,047               │  ││
│  ┌─────────────────────────────┐   │  └─────────────────────────────────┘  ││
│  │ ⚠️ Incompatibility Warning   │   │                                       ││
│  │ This charm requires a        │   │  ┌───────────┐ ┌────────────────┐    ││
│  │ connector for this chain.    │   │  │Reset Build│ │ Add to Cart 🛒 │    ││
│  └─────────────────────────────┘   │  └───────────┘ └────────────────┘    ││
│  └─────────────────────────────────┴───────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```
