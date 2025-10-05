import { getProducts, getSales } from "./storage"
import { getSalesAnalytics, getTopProducts, getCategoryAnalytics } from "./analytics"

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export class KioskAIAssistant {
  private getKioskData() {
    const products = getProducts()
    const sales = getSales()
    const analytics = getSalesAnalytics(30)
    const topProducts = getTopProducts(30)
    const categoryData = getCategoryAnalytics(30)

    return {
      products,
      sales,
      analytics,
      topProducts,
      categoryData,
      totalProducts: products.length,
      lowStockProducts: products.filter((p) => p.stock < 10),
      outOfStockProducts: products.filter((p) => p.stock === 0),
      categories: Array.from(new Set(products.map((p) => p.category))),
    }
  }

  private analyzeQuery(query: string): string {
    const lowerQuery = query.toLowerCase()
    const data = this.getKioskData()

    // Consultas sobre inventario
    if (lowerQuery.includes("stock") || lowerQuery.includes("inventario") || lowerQuery.includes("productos")) {
      if (lowerQuery.includes("bajo") || lowerQuery.includes("poco")) {
        const lowStock = data.lowStockProducts
        if (lowStock.length === 0) {
          return "✅ Excelente! No tienes productos con stock bajo en este momento."
        }
        return `⚠️ Tienes ${lowStock.length} productos con stock bajo:\n\n${lowStock.map((p) => `• ${p.name}: ${p.stock} unidades restantes`).join("\n")}\n\nTe recomiendo reabastecer estos productos pronto.`
      }

      if (lowerQuery.includes("agotado") || lowerQuery.includes("sin stock")) {
        const outOfStock = data.outOfStockProducts
        if (outOfStock.length === 0) {
          return "✅ Perfecto! No tienes productos agotados."
        }
        return `🚨 Tienes ${outOfStock.length} productos agotados:\n\n${outOfStock.map((p) => `• ${p.name}`).join("\n")}\n\n¡Necesitas reabastecerlos urgentemente!`
      }

      return `📦 **Resumen de Inventario:**\n\n• Total de productos: ${data.totalProducts}\n• Categorías: ${data.categories.join(", ")}\n• Productos con stock bajo: ${data.lowStockProducts.length}\n• Productos agotados: ${data.outOfStockProducts.length}\n\n¿Te gustaría saber algo específico sobre algún producto?`
    }

    // Consultas sobre ventas
    if (lowerQuery.includes("venta") || lowerQuery.includes("ingreso") || lowerQuery.includes("ganancia")) {
      const { totalSales, totalRevenue, averageSale } = data.analytics

      if (lowerQuery.includes("hoy") || lowerQuery.includes("día")) {
        const today = new Date().toISOString().split("T")[0]
        const todaySales = data.sales.filter((s) => s.date.startsWith(today))
        const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0)

        return `📊 **Ventas de Hoy:**\n\n• Número de ventas: ${todaySales.length}\n• Ingresos: $${todayRevenue.toFixed(2)}\n• Promedio por venta: $${todaySales.length > 0 ? (todayRevenue / todaySales.length).toFixed(2) : "0.00"}`
      }

      return `📈 **Resumen de Ventas (últimos 30 días):**\n\n• Total de ventas: ${totalSales}\n• Ingresos totales: $${totalRevenue.toFixed(2)}\n• Venta promedio: $${averageSale.toFixed(2)}\n\n¿Quieres ver los productos más vendidos?`
    }

    // Consultas sobre productos específicos
    const productMatch = data.products.find(
      (p) => lowerQuery.includes(p.name.toLowerCase()) || (p.barcode && lowerQuery.includes(p.barcode)),
    )

    if (productMatch) {
      const productSales = data.topProducts.find((tp) => tp.product.id === productMatch.id)
      const salesInfo = productSales
        ? `\n• Vendidos (30 días): ${productSales.quantity} unidades\n• Ingresos generados: $${productSales.revenue.toFixed(2)}`
        : "\n• No se han registrado ventas recientes"

      return `🏷️ **${productMatch.name}:**\n\n• Precio: $${productMatch.price.toFixed(2)}\n• Stock actual: ${productMatch.stock} unidades\n• Categoría: ${productMatch.category}${productMatch.barcode ? `\n• Código: ${productMatch.barcode}` : ""}${salesInfo}`
    }

    // Consultas sobre categorías
    const categoryMatch = data.categories.find((cat) => lowerQuery.includes(cat.toLowerCase()))
    if (categoryMatch) {
      const categoryProducts = data.products.filter((p) => p.category === categoryMatch)
      const categoryAnalytics = data.categoryData.find((c) => c.category === categoryMatch)

      return `📂 **Categoría: ${categoryMatch}**\n\n• Productos: ${categoryProducts.length}\n• Stock total: ${categoryProducts.reduce((sum, p) => sum + p.stock, 0)} unidades\n• Valor del inventario: $${categoryProducts.reduce((sum, p) => sum + p.price * p.stock, 0).toFixed(2)}${categoryAnalytics ? `\n• Ventas (30 días): ${categoryAnalytics.quantity} unidades\n• Ingresos: $${categoryAnalytics.revenue.toFixed(2)}` : ""}`
    }

    // Consultas sobre productos más vendidos
    if (lowerQuery.includes("más vendido") || lowerQuery.includes("popular") || lowerQuery.includes("top")) {
      if (data.topProducts.length === 0) {
        return "📊 No hay datos de ventas disponibles aún."
      }

      const top5 = data.topProducts.slice(0, 5)
      return `🏆 **Productos Más Vendidos (últimos 30 días):**\n\n${top5
        .map(
          (item, index) =>
            `${index + 1}. ${item.product.name}\n   • Vendidos: ${item.quantity} unidades\n   • Ingresos: $${item.revenue.toFixed(2)}`,
        )
        .join("\n\n")}`
    }

    // Consultas generales o ayuda
    if (lowerQuery.includes("ayuda") || lowerQuery.includes("qué puedes hacer")) {
      return `🤖 **¡Hola! Soy tu asistente de kiosco.** Puedo ayudarte con:\n\n📦 **Inventario:**\n• "¿Qué productos tienen stock bajo?"\n• "¿Cuántas Coca Colas tengo?"\n• "Productos agotados"\n\n📊 **Ventas:**\n• "¿Cuánto vendí hoy?"\n• "Productos más vendidos"\n• "Ingresos del mes"\n\n🏷️ **Productos:**\n• "Información de [nombre del producto]"\n• "Productos de la categoría bebidas"\n\n¡Pregúntame lo que necesites saber sobre tu kiosco!`
    }

    // Respuesta por defecto
    return `🤔 No estoy seguro de cómo ayudarte con esa consulta. \n\nPuedes preguntarme sobre:\n• Stock e inventario\n• Ventas e ingresos\n• Información de productos específicos\n• Categorías de productos\n\nEscribe "ayuda" para ver más opciones.`
  }

  async processMessage(message: string): Promise<string> {
    // Simular un pequeño delay para parecer más natural
    await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000))

    return this.analyzeQuery(message)
  }
}
