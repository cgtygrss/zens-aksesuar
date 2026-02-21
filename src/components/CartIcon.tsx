"use client"

import { useCartStore } from "@/store/useCartStore"
import { ShoppingCart } from "lucide-react"
import { Link } from "@/i18n/routing"
import { useEffect, useState } from "react"

export function CartIcon() {
    const items = useCartStore((state) => state.items)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const itemCount = items.reduce((total, item) => total + item.quantity, 0)

    return (
        <Link href="/cart" className="p-2 hover:text-stone-100 transition-colors relative">
            <ShoppingCart className="h-5 w-5" />
            {mounted && itemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[9px] font-bold text-black border border-stone-950">
                    {itemCount}
                </span>
            )}
        </Link>
    )
}
