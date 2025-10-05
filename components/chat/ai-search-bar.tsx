"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Search, TrendingUp, Package, DollarSign, Lightbulb, X } from "lucide-react"
import { getProducts, getSales } from "@/lib/storage"

interface SearchResult {
  id: string
  query: string
  response: string
  type: "stock" | "sales" | "suggestion" | "info"
  timestamp: Date
}

export function AISearchBar() {
  const [query, setQuery] = useState("")
  const [result, setResult] = useState<SearchResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const generateResponse = (userQuery: string): { response: string; type: SearchResult["type"] } => {
    const lowerQuery = userQuery.toLowerCase()
    const products = getProducts()
    const sales = getSales()

    // Análisis de stock
    if (lowerQuery.includes("stock") || lowerQuery.includes("inventario") || lowerQuery.includes("queda")) {
      const lowStock = products.filter((p) => p.stock < 10)
      if (lowStock.length > 0) {
        return {
          response: `Stock bajo en: ${lowStock.map((p) => `${p.name} (${p.stock})`).join(", ")}`,
          type: "stock",
        }
      }
      return {
        response: `Inventario en buen estado: ${products.length} productos disponibles`,
        type: "stock",
      }
    }

    // Análisis de ventas
    if (lowerQuery.includes("vend") || lowerQuery.includes("venta") || lowerQuery.includes("hoy")) {
      const today = new Date().toDateString()
      const todaySales = sales.filter((s) => new Date(s.date).toDateString() === today)

      if (todaySales.length === 0) {
        return { response: "Sin ventas registradas hoy", type: "sales" }
      }

      const totalToday = todaySales.reduce((sum, s) => sum + s.total, 0)
      const itemsSold = todaySales.reduce((sum, s) => s.items.reduce((iSum, i) => iSum + i.quantity, 0), 0)

      return {
        response: `Ventas hoy: $${totalToday.toFixed(2)} en ${todaySales.length} transacciones (${itemsSold} productos)`,
        type: "sales",
      }
    }

    // Ventas mensuales
    if (lowerQuery.includes("mes") || lowerQuery.includes("mensual")) {
      const thisMonth = new Date().getMonth()
      const thisYear = new Date().getFullYear()
      const monthlySales = sales.filter((s) => {
        const saleDate = new Date(s.date)
        return saleDate.getMonth() === thisMonth && saleDate.getFullYear() === thisYear
      })

      const totalMonth = monthlySales.reduce((sum, s) => sum + s.total, 0)
      return {
        response: `Ventas del mes: $${totalMonth.toFixed(2)} en ${monthlySales.length} transacciones`,
        type: "sales",
      }
    }

    // Sugerencias de ofertas
    if (lowerQuery.includes("oferta") || lowerQuery.includes("promocion") || lowerQuery.includes("descuento")) {
      const highStock = products.filter((p) => p.stock > 30).sort((a, b) => b.stock - a.stock)

      if (highStock.length > 0) {
        return {
          response: `Promoción sugerida: ${highStock[0].name} (${highStock[0].stock} unidades) - Descuento 15% o 2x1`,
          type: "suggestion",
        }
      }
      return {
        response: "Stock equilibrado - No se necesitan promociones urgentes",
        type: "suggestion",
      }
    }

    // Recomendaciones
    if (lowerQuery.includes("mejorar") || lowerQuery.includes("consejo") || lowerQuery.includes("recomend")) {
      const lowStock = products.filter((p) => p.stock < 10)
      if (lowStock.length > 0) {
        return {
          response: `Reabastecer: ${lowStock.map((p) => p.name).join(", ")}`,
          type: "suggestion",
        }
      }
      return {
        response: "Analiza tus ventas semanalmente para identificar tendencias",
        type: "suggestion",
      }
    }

    // Productos específicos
    const matchedProduct = products.find((p) => lowerQuery.includes(p.name.toLowerCase()))
    if (matchedProduct) {
      return {
        response: `${matchedProduct.name}: $${matchedProduct.price} | Stock: ${matchedProduct.stock} unidades | ${matchedProduct.category}`,
        type: "info",
      }
    }

    return {
      response: "Pregúntame sobre: stock, ventas, ofertas, recomendaciones o productos específicos",
      type: "info",
    }
  }

  const handleSearch = () => {
    if (!query.trim()) return

    setIsLoading(true)

    setTimeout(() => {
      const { response, type } = generateResponse(query)
      setResult({
        id: Date.now().toString(),
        query: query,
        response: response,
        type: type,
        timestamp: new Date(),
      })
      setIsLoading(false)
    }, 400)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch()
    }
  }

  const handleClear = () => {
    setQuery("")
    setResult(null)
    inputRef.current?.focus()
  }

  const getIcon = (type: SearchResult["type"]) => {
    switch (type) {
      case "stock":
        return <Package className="h-5 w-5" />
      case "sales":
        return <DollarSign className="h-5 w-5" />
      case "suggestion":
        return <Lightbulb className="h-5 w-5" />
      default:
        return <TrendingUp className="h-5 w-5" />
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <div className="relative bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400">
          <Search className="h-5 w-5" />
        </div>
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Pregunta sobre stock, ventas, ofertas..."
          className="h-16 pl-14 pr-14 text-base border-0 focus-visible:ring-0 bg-transparent"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Limpiar búsqueda"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-primary">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      {result && !isLoading && (
        <Card className="p-6 shadow-sm border-gray-200 bg-white">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 text-primary">
              {getIcon(result.type)}
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-lg font-medium text-gray-900 leading-relaxed">{result.response}</p>
              <p className="text-xs text-gray-400">
                Hace {Math.floor((Date.now() - result.timestamp.getTime()) / 1000)}s
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
