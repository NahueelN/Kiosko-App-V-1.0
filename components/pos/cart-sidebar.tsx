"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { CartItem } from "@/lib/types"
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react"

interface CartSidebarProps {
  items: CartItem[]
  total: number
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
  onCheckout: () => void
  onClearCart: () => void
}

export function CartSidebar({
  items,
  total,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onClearCart,
}: CartSidebarProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Carrito ({items.length})
        </CardTitle>
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={onClearCart} className="w-full bg-transparent">
            <Trash2 className="h-4 w-4 mr-2" />
            Limpiar carrito
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center text-muted-foreground">
            <div>
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>El carrito está vacío</p>
              <p className="text-sm">Selecciona productos para agregar</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{item.product.name}</h4>
                    <p className="text-sm text-muted-foreground">${item.product.price.toFixed(2)} c/u</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      className="h-8 w-8 p-0"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>

                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => onUpdateQuantity(item.product.id, Number.parseInt(e.target.value) || 0)}
                      className="w-16 h-8 text-center"
                      min="0"
                      max={item.product.stock}
                    />

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onRemoveItem(item.product.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-right">
                    <Badge variant="secondary">${(item.product.price * item.quantity).toFixed(2)}</Badge>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4">
              <Separator />
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>

              <Button onClick={onCheckout} className="w-full h-12 text-lg" size="lg">
                Procesar Venta
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
