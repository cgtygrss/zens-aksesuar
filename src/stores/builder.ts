import { create } from 'zustand';

export interface BuilderSlot {
  id: string;
  type: string;
  name: string;
  product?: {
    _id: string;
    slug: string;
    name: string;
    price: number;
    image?: string;
  };
  variant?: {
    _id: string;
    sku: string;
    price: number;
  };
}

export interface BuilderState {
  jewelryType: {
    _id: string;
    slug: string;
    name: string;
    slots: Array<{
      id: string;
      type: string;
      name: string;
      required: boolean;
      maxItems: number;
    }>;
  } | null;
  slots: BuilderSlot[];
  selectedSlotId: string | null;
  material: {
    code: string;
    name: string;
    color?: string;
    priceMultiplier: number;
  } | null;
  isValid: boolean;
  issues: Array<{ type: string; message: string; productIds: string[] }>;
  recommendations: Array<{ type: string; message: string }>;

  // Actions
  setJewelryType: (type: BuilderState['jewelryType']) => void;
  selectSlot: (slotId: string | null) => void;
  setSlotProduct: (slotId: string, product: BuilderSlot['product'], variant: BuilderSlot['variant']) => void;
  removeSlotProduct: (slotId: string) => void;
  setMaterial: (material: BuilderState['material']) => void;
  setValidation: (isValid: boolean, issues: BuilderState['issues'], recommendations: BuilderState['recommendations']) => void;
  reset: () => void;

  // Computed
  getTotalPrice: () => number;
  getSelectedProductIds: () => string[];
  getSelectedVariantIds: () => string[];
  isComplete: () => boolean;
}

const initialState = {
  jewelryType: null,
  slots: [],
  selectedSlotId: null,
  material: null,
  isValid: true,
  issues: [],
  recommendations: [],
};

export const useBuilderStore = create<BuilderState>((set, get) => ({
  ...initialState,

  setJewelryType: (type) =>
    set({
      jewelryType: type,
      slots: type?.slots.map((s) => ({
        id: s.id,
        type: s.type,
        name: s.name,
      })) || [],
      selectedSlotId: type?.slots[0]?.id || null,
    }),

  selectSlot: (slotId) => set({ selectedSlotId: slotId }),

  setSlotProduct: (slotId, product, variant) =>
    set((state) => ({
      slots: state.slots.map((s) =>
        s.id === slotId ? { ...s, product, variant } : s
      ),
    })),

  removeSlotProduct: (slotId) =>
    set((state) => ({
      slots: state.slots.map((s) =>
        s.id === slotId ? { ...s, product: undefined, variant: undefined } : s
      ),
    })),

  setMaterial: (material) => set({ material }),

  setValidation: (isValid, issues, recommendations) =>
    set({ isValid, issues, recommendations }),

  reset: () => set(initialState),

  getTotalPrice: () => {
    const state = get();
    const basePrice = state.slots.reduce(
      (sum, slot) => sum + (slot.variant?.price || 0),
      0
    );
    const multiplier = state.material?.priceMultiplier || 1;
    return basePrice * multiplier;
  },

  getSelectedProductIds: () => {
    const state = get();
    return state.slots
      .filter((s) => s.product)
      .map((s) => s.product!._id);
  },

  getSelectedVariantIds: () => {
    const state = get();
    return state.slots
      .filter((s) => s.variant)
      .map((s) => s.variant!._id);
  },

  isComplete: () => {
    const state = get();
    if (!state.jewelryType) return false;
    
    const requiredSlots = state.jewelryType.slots.filter((s) => s.required);
    return requiredSlots.every((rs) =>
      state.slots.find((s) => s.id === rs.id)?.product
    );
  },
}));
