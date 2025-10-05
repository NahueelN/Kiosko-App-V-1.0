"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CartList } from "@/components/pos/cart-list"
import { SaleReceipt } from "@/components/pos/sale-receipt"
import { BarcodeScanner } from "@/components/pos/barcode-scanner"
import { ProductManagement } from "@/components/products/product-management"
import { useCart } from "@/hooks/use-cart"
import { getProducts, saveSale } from "@/lib/storage"
import type { Product, Sale } from "@/lib/types"
import { ShoppingCart, Package, Store } from "lucide-react"
import { AIChat } from "@/components/chat/ai-chat"
import { AISearchBar } from "@/components/chat/ai-search-bar"

export default function KioskPOS() {
  const [products, setProducts] = useState<Product[]>([])
  const [activeTab, setActiveTab] = useState("pos")
  const [showReceipt, setShowReceipt] = useState(false)
  const cart = useCart()

  useEffect(() => {
    setProducts(getProducts())
  }, [])

  const handleShowReceipt = () => {
    if (cart.items.length === 0) return
    setShowReceipt(true)
  }

  const handleConfirmSale = () => {
    const sale: Sale = {
      id: Date.now().toString(),
      items: cart.items,
      total: cart.total,
      date: new Date().toISOString(),
      paymentMethod: "cash",
    }

    saveSale(sale)
    cart.clearCart()
    setProducts(getProducts())
    setShowReceipt(false)

    alert(`Venta confirmada por $${sale.total.toFixed(2)}`)
  }

  const handleProductScanned = (product: Product) => {
    cart.addItem(product, 1)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-primary shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md">
                <Store className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Mi Kiosco</h1>
                <p className="text-sm text-white/80">Sistema de ventas</p>
              </div>
            </div>

            <div className="bg-white rounded-xl px-6 py-3 shadow-md">
              <p className="text-xs text-muted-foreground">Productos</p>
              <p className="text-2xl font-bold text-primary">{cart.itemCount}</p>
            </div>
          </div>

          <AISearchBar />
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 h-14 bg-card shadow-sm">
            <TabsTrigger value="pos" className="flex items-center gap-2 text-base">
              <ShoppingCart className="h-5 w-5" />
              Ventas
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2 text-base">
              <Package className="h-5 w-5" />
              Productos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pos" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Search and Cart Section */}
              <div className="space-y-4">
                <BarcodeScanner products={products} onProductScanned={handleProductScanned} />
              </div>

              {/* Cart Section */}
              <div>
                <CartList
                  items={cart.items}
                  total={cart.total}
                  onUpdateQuantity={cart.updateQuantity}
                  onRemoveItem={cart.removeItem}
                  onShowReceipt={handleShowReceipt}
                  onClearCart={cart.clearCart}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="products">
            <ProductManagement />
          </TabsContent>
        </Tabs>
      </div>

      {showReceipt && (
        <SaleReceipt
          items={cart.items}
          total={cart.total}
          onClose={() => setShowReceipt(false)}
          onConfirm={handleConfirmSale}
        />
      )}

      <AIChat />
    </div>
  )
}
