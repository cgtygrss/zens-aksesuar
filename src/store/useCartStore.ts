import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    productId: string;
    name: string;
    variantSku: string;
    price: number;
    quantity: number;
    image: string;
}

interface CartState {
    items: CartItem[];
    addItem: (item: CartItem) => void;
    removeItem: (variantSku: string) => void;
    updateQuantity: (variantSku: string, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (item) => {
                set((state) => {
                    const existing = state.items.find((i) => i.variantSku === item.variantSku);
                    if (existing) {
                        return {
                            items: state.items.map((i) =>
                                i.variantSku === item.variantSku
                                    ? { ...i, quantity: i.quantity + item.quantity }
                                    : i
                            ),
                        };
                    }
                    return { items: [...state.items, item] };
                });
            },
            removeItem: (variantSku) => {
                set((state) => ({
                    items: state.items.filter((i) => i.variantSku !== variantSku),
                }));
            },
            updateQuantity: (variantSku, quantity) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.variantSku === variantSku ? { ...i, quantity } : i
                    ),
                }));
            },
            clearCart: () => set({ items: [] }),
            getTotal: () => {
                return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
            },
        }),
        {
            name: 'zens-cart-storage',
        }
    )
);
