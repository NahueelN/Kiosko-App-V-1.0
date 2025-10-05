"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { CartItem } from "@/lib/types"
import { Receipt, X } from "lucide-react"

interface SaleReceiptProps {
  items: CartItem[]
  total: number
  onClose: () => void
  onConfirm: () => void
}

export function SaleReceipt({ items, total, onClose, onConfirm }: SaleReceiptProps) {
  const currentDate = new Date().toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader className="text-center relative">
          <Button variant="ghost" size="sm" onClick={onClose} className="absolute right-2 top-2 h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Receipt className="h-6 w-6" />
            <CardTitle className="text-xl">Boleta de Venta</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">Mi Kiosco POS</p>
          <p className="text-xs text-muted-foreground">{currentDate}</p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.quantity} x ${item.product.price.toFixed(2)}
                  </p>
                </div>
                <p className="font-bold">${(item.product.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-primary">
              <span>TOTAL A PAGAR:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-3 pt-2">
            <Button onClick={onConfirm} className="w-full h-12 text-lg" size="lg">
              Confirmar Venta
            </Button>
            <Button onClick={onClose} variant="outline" className="w-full bg-transparent" size="lg">
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
