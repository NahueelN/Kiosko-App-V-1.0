"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { CartItem } from "@/lib/types"
import { Minus, Plus, Trash2, ShoppingCart, Receipt } from "lucide-react"
import { useEffect } from "react"

interface CartListProps {
  items: CartItem[]
  total: number
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
  onShowReceipt: () => void
  onClearCart: () => void
}

export function CartList({ items, total, onUpdateQuantity, onRemoveItem, onShowReceipt, onClearCart }: CartListProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F1 to finalize sale
      if (e.key === "F1" && items.length > 0) {
        e.preventDefault()
        onShowReceipt()
      }
      // Delete key to remove last item
      if (e.key === "Delete" && items.length > 0 && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault()
        onRemoveItem(items[items.length - 1].product.id)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [items, onShowReceipt, onRemoveItem])

  return (
    <Card className="h-full flex flex-col shadow-lg">
      <CardHeader className="pb-4 bg-primary/5">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Receipt className="h-6 w-6" />
          Ticket de Venta
        </CardTitle>
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={onClearCart} className="w-full mt-2 bg-transparent">
            <Trash2 className="h-4 w-4 mr-2" />
            Limpiar todo
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center text-muted-foreground p-8">
            <div>
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="text-xl font-medium">Ticket vacío</p>
              <p className="text-sm mt-2">Busca productos para comenzar la venta</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              {/* Header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-muted/50 border-b font-semibold text-sm">
                <div className="col-span-5">Producto</div>
                <div className="col-span-2 text-center">Cant.</div>
                <div className="col-span-2 text-right">Precio</div>
                <div className="col-span-2 text-right">Subtotal</div>
                <div className="col-span-1"></div>
              </div>

              {/* Items */}
              {items.map((item) => {
                const exceedsStock = item.quantity > item.product.stock
                const isLowStock = item.product.stock <= 5

                return (
                  <div
                    key={item.product.id}
                    className={`grid grid-cols-12 gap-2 px-4 py-4 border-b hover:bg-muted/30 transition-colors ${
                      exceedsStock ? "bg-red-50" : isLowStock ? "bg-orange-50" : ""
                    }`}
                  >
                    <div className="col-span-5">
                      <p className="font-medium text-base">{item.product.name}</p>
                      {exceedsStock && (
                        <p className="text-xs text-red-600 font-semibold mt-1">
                          ⚠ Supera stock disponible ({item.product.stock})
                        </p>
                      )}
                      {isLowStock && !exceedsStock && (
                        <p className="text-xs text-orange-600 font-semibold mt-1">⚠ Stock bajo</p>
                      )}
                    </div>

                    <div className="col-span-2 flex items-center justify-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="h-7 w-7 p-0"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-bold text-lg w-8 text-center">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        className="h-7 w-7 p-0"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="col-span-2 flex items-center justify-end">
                      <span className="font-medium">${item.product.price.toFixed(2)}</span>
                    </div>

                    <div className="col-span-2 flex items-center justify-end">
                      <span className="font-bold text-primary text-lg">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemoveItem(item.product.id)}
                        className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t bg-muted/30 p-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xl font-semibold">TOTAL:</span>
                <span className="text-3xl font-bold text-primary">${total.toFixed(2)}</span>
              </div>

              <Button onClick={onShowReceipt} className="w-full h-16 text-xl font-semibold" size="lg">
                <Receipt className="h-6 w-6 mr-3" />
                Cobrar / Finalizar Venta
                <span className="ml-3 text-sm opacity-80">(F1)</span>
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Atajos: F1 = Cobrar | Supr = Eliminar último producto
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
