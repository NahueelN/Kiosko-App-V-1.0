"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { MessageCircle, X, Send, Bot, User } from "lucide-react"
import { getProducts, getSales } from "@/lib/storage"

interface Message {
  id: string
  text: string
  sender: "user" | "assistant"
  timestamp: Date
}

export function AIChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hola! Soy tu asistente virtual. Puedo ayudarte con información sobre tu inventario, ventas y sugerencias para tu negocio. ¿En qué puedo ayudarte?",
      sender: "assistant",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()
    const products = getProducts()
    const sales = getSales()

    // Análisis de stock
    if (lowerMessage.includes("stock") || lowerMessage.includes("inventario") || lowerMessage.includes("queda")) {
      if (lowerMessage.includes("bebida")) {
        const bebidas = products.filter((p) => p.category === "Bebidas")
        const totalStock = bebidas.reduce((sum, p) => sum + p.stock, 0)
        return `Tienes ${totalStock} unidades de bebidas en stock. Productos: ${bebidas.map((p) => `${p.name} (${p.stock})`).join(", ")}.`
      }

      const lowStock = products.filter((p) => p.stock < 10)
      if (lowStock.length > 0) {
        return `Productos con stock bajo: ${lowStock.map((p) => `${p.name} (${p.stock} unidades)`).join(", ")}. Te recomiendo reabastecer pronto.`
      }
      return `Tu inventario está en buen estado. Tienes ${products.length} productos con stock adecuado.`
    }

    // Análisis de ventas
    if (lowerMessage.includes("vend") || lowerMessage.includes("venta")) {
      const today = new Date().toDateString()
      const todaySales = sales.filter((s) => new Date(s.date).toDateString() === today)

      if (todaySales.length === 0) {
        return "Aún no hay ventas registradas hoy. ¡Es un buen momento para comenzar!"
      }

      const totalToday = todaySales.reduce((sum, s) => sum + s.total, 0)
      const itemsSold = todaySales.reduce((sum, s) => s.items.reduce((iSum, i) => iSum + i.quantity, 0), 0)

      // Productos más vendidos
      const productSales: { [key: string]: number } = {}
      todaySales.forEach((sale) => {
        sale.items.forEach((item) => {
          productSales[item.product.name] = (productSales[item.product.name] || 0) + item.quantity
        })
      })

      const topProduct = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0]

      return `Hoy has vendido $${totalToday.toFixed(2)} en ${todaySales.length} transacciones (${itemsSold} productos). ${topProduct ? `El producto más vendido es ${topProduct[0]} con ${topProduct[1]} unidades.` : ""}`
    }

    // Sugerencias de ofertas
    if (lowerMessage.includes("oferta") || lowerMessage.includes("promocion") || lowerMessage.includes("exceso")) {
      const highStock = products.filter((p) => p.stock > 30).sort((a, b) => b.stock - a.stock)

      if (highStock.length > 0) {
        return `Tienes exceso de stock en: ${highStock
          .slice(0, 3)
          .map((p) => `${p.name} (${p.stock} unidades)`)
          .join(", ")}. Podrías hacer una promoción 2x1 o descuento del 15% para moverlos más rápido.`
      }
      return "Tu stock está equilibrado. No hay productos con exceso significativo en este momento."
    }

    // Sugerencias de mejora
    if (lowerMessage.includes("mejorar") || lowerMessage.includes("consejo") || lowerMessage.includes("sugerencia")) {
      const lowStock = products.filter((p) => p.stock < 10)
      const suggestions = []

      if (lowStock.length > 0) {
        suggestions.push(`Reabastecer productos con stock bajo: ${lowStock.map((p) => p.name).join(", ")}`)
      }

      suggestions.push("Considera agregar productos complementarios (ej: si vendes bebidas, agrega snacks)")
      suggestions.push("Implementa un programa de fidelidad para clientes frecuentes")
      suggestions.push("Analiza tus ventas semanalmente para identificar patrones")

      return suggestions.join(". ")
    }

    // Información de categorías
    if (lowerMessage.includes("categoria") || lowerMessage.includes("tipo")) {
      const categories = [...new Set(products.map((p) => p.category))]
      const categoryStats = categories.map((cat) => {
        const catProducts = products.filter((p) => p.category === cat)
        return `${cat}: ${catProducts.length} productos`
      })
      return `Tienes productos en ${categories.length} categorías: ${categoryStats.join(", ")}.`
    }

    // Respuesta por defecto
    return "Puedo ayudarte con información sobre tu stock, ventas del día, sugerencias de ofertas y consejos para mejorar tu negocio. ¿Qué te gustaría saber?"
  }

  const handleSendMessage = () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")

    // Simulate AI response delay
    setTimeout(() => {
      const response = generateResponse(inputValue)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: "assistant",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg hover:scale-110 transition-transform z-50"
        >
          <MessageCircle className="h-7 w-7" />
        </Button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 h-[600px] shadow-2xl flex flex-col z-50 border-2 border-primary/20">
          {/* Header */}
          <div className="bg-primary text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Asistente IA</h3>
                <p className="text-xs text-white/80">Siempre disponible</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-3 ${message.sender === "user" ? "flex-row-reverse" : ""}`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === "user" ? "bg-primary" : "bg-white border-2 border-primary/20"
                  }`}
                >
                  {message.sender === "user" ? (
                    <User className="h-4 w-4 text-white" />
                  ) : (
                    <Bot className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div
                  className={`flex-1 rounded-2xl p-3 ${
                    message.sender === "user"
                      ? "bg-primary text-white rounded-tr-none"
                      : "bg-white border border-border rounded-tl-none"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.text}</p>
                  <p
                    className={`text-xs mt-1 ${message.sender === "user" ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-background">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu pregunta..."
                className="flex-1"
              />
              <Button onClick={handleSendMessage} size="icon" disabled={!inputValue.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  )
}
