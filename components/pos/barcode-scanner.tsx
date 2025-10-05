"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Search } from "lucide-react"
import type { Product } from "@/lib/types"

interface BarcodeScannerProps {
  products: Product[]
  onProductScanned: (product: Product) => void
}

export function BarcodeScanner({ products, onProductScanned }: BarcodeScannerProps) {
  const [searchValue, setSearchValue] = useState("")
  const [lastScannedProduct, setLastScannedProduct] = useState<Product | null>(null)
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "error">("idle")
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Auto-focus the input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const filterProducts = (query: string) => {
    if (!query.trim() || /^\d+$/.test(query)) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8) // Show more suggestions

    setSuggestions(filtered)
    setShowSuggestions(filtered.length > 0)
    setSelectedIndex(-1)
  }

  const handleScan = (code: string) => {
    if (!code.trim()) return

    // Find product by barcode
    const product = products.find((p) => p.barcode === code.trim())

    if (product && product.stock > 0) {
      onProductScanned(product)
      setLastScannedProduct(product)
      setScanStatus("success")
      setSearchValue("")
      setShowSuggestions(false)

      // Reset status after 2 seconds
      setTimeout(() => {
        setScanStatus("idle")
        setLastScannedProduct(null)
      }, 2000)
    } else {
      setScanStatus("error")
      setTimeout(() => {
        setScanStatus("idle")
      }, 2000)
    }
  }

  const handleSelectProduct = (product: Product) => {
    onProductScanned(product)
    setLastScannedProduct(product)
    setScanStatus("success")
    setSearchValue("")
    setShowSuggestions(false)
    setSuggestions([])

    setTimeout(() => {
      setScanStatus("idle")
      setLastScannedProduct(null)
    }, 2000)

    // Refocus input
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (showSuggestions && selectedIndex >= 0 && suggestions[selectedIndex]) {
        handleSelectProduct(suggestions[selectedIndex])
      } else {
        handleScan(searchValue)
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
      setSelectedIndex(-1)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)

    // Auto-scan when code reaches typical barcode length (8-13 digits)
    if (value.length >= 8 && /^\d+$/.test(value)) {
      setTimeout(() => handleScan(value), 100)
    } else {
      filterProducts(value)
    }
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          ref={inputRef}
          placeholder="Buscar producto por nombre o escanear código..."
          value={searchValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyPress}
          className="text-xl h-16 pr-14 border-2 border-primary/20 focus:border-primary shadow-sm"
          autoComplete="off"
        />
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
          {scanStatus === "success" && <CheckCircle className="h-6 w-6 text-green-500" />}
          {scanStatus === "error" && <XCircle className="h-6 w-6 text-red-500" />}
          {scanStatus === "idle" && <Search className="h-6 w-6 text-muted-foreground" />}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-2 bg-white border-2 border-primary/20 rounded-xl shadow-xl max-h-96 overflow-y-auto"
          >
            {suggestions.map((product, index) => {
              const isLowStock = product.stock <= 5
              const isOutOfStock = product.stock === 0

              return (
                <button
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                  disabled={isOutOfStock}
                  className={`w-full text-left px-5 py-4 transition-colors border-b border-gray-100 last:border-b-0 ${
                    index === selectedIndex ? "bg-primary/10" : "hover:bg-primary/5"
                  } ${isOutOfStock ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-lg text-gray-900">{product.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span
                          className={`text-sm font-medium ${
                            isOutOfStock ? "text-red-600" : isLowStock ? "text-orange-600" : "text-gray-600"
                          }`}
                        >
                          Stock: {product.stock}
                          {isOutOfStock && " (Sin stock)"}
                          {isLowStock && !isOutOfStock && " (Stock bajo)"}
                        </span>
                        <span className="text-sm text-gray-500">Código: {product.barcode}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="ml-3 text-lg px-3 py-1">
                      ${product.price.toFixed(2)}
                    </Badge>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {scanStatus === "success" && lastScannedProduct && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
          <span className="text-green-800 font-semibold text-lg">Producto agregado: {lastScannedProduct.name}</span>
          <Badge variant="secondary" className="ml-auto">
            ${lastScannedProduct.price.toFixed(2)}
          </Badge>
        </div>
      )}

      {scanStatus === "error" && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
          <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <span className="text-red-800 font-semibold text-lg">Producto no encontrado o sin stock</span>
        </div>
      )}

      <p className="text-sm text-muted-foreground text-center">
        Usa el teclado para buscar y seleccionar productos (↑ ↓ Enter)
      </p>
    </div>
  )
}
