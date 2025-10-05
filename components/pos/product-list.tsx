"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/lib/types"
import { Search, Plus, ArrowLeft, Package } from "lucide-react"

interface ProductListProps {
  products: Product[]
  onAddToCart: (product: Product) => void
}

export function ProductList({ products, onAddToCart }: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const categories = Array.from(new Set(products.map((p) => p.category)))

  const filteredProducts = selectedCategory
    ? products.filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.barcode?.includes(searchTerm)
        const matchesCategory = product.category === selectedCategory
        return matchesSearch && matchesCategory && product.stock > 0
      })
    : []

  const getCategoryCount = (category: string) => {
    return products.filter((p) => p.category === category && p.stock > 0).length
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle>{selectedCategory ? selectedCategory : "Categorías"}</CardTitle>
          {selectedCategory && (
            <Button variant="outline" size="sm" onClick={() => setSelectedCategory(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          )}
        </div>

        {selectedCategory && (
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar producto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="h-[calc(100%-180px)] overflow-y-auto">
        {!selectedCategory ? (
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category) => (
              <Button
                key={category}
                variant="outline"
                size="lg"
                onClick={() => setSelectedCategory(category)}
                className="h-32 flex flex-col items-center justify-center gap-3 hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Package className="h-10 w-10" />
                <div className="text-center">
                  <p className="font-semibold text-lg capitalize">{category}</p>
                  <p className="text-sm opacity-70">{getCategoryCount(category)} productos</p>
                </div>
              </Button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-lg">{product.name}</h3>
                    <Badge variant={product.stock < 10 ? "destructive" : "secondary"}>Stock: {product.stock}</Badge>
                  </div>
                  <p className="text-xl font-bold text-primary mt-1">${product.price.toFixed(2)}</p>
                </div>

                <Button onClick={() => onAddToCart(product)} size="lg" className="h-12 px-6">
                  <Plus className="h-5 w-5 mr-2" />
                  Agregar
                </Button>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">No se encontraron productos</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
