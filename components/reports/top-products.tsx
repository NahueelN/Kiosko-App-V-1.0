"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { Product } from "@/lib/types"
import { Package, TrendingUp } from "lucide-react"

interface TopProductsProps {
  products: Array<{
    quantity: number
    revenue: number
    product: Product
  }>
}

export function TopProducts({ products }: TopProductsProps) {
  const maxQuantity = Math.max(...products.map((p) => p.quantity), 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Productos Más Vendidos
        </CardTitle>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay datos de ventas</p>
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((item, index) => (
              <div key={item.product.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="w-8 h-8 rounded-full flex items-center justify-center">
                      {index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">{item.product.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{item.quantity} vendidos</p>
                    <p className="text-sm text-muted-foreground">${item.revenue.toFixed(2)}</p>
                  </div>
                </div>
                <Progress value={(item.quantity / maxQuantity) * 100} className="h-2" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
