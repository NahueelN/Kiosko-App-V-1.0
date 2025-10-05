import { getSales } from "./storage"
import type { Product } from "./types"

export const getDateRange = (days: number) => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - days)
  return { start, end }
}

export const formatDate = (date: Date) => {
  return date.toISOString().split("T")[0]
}

export const getSalesAnalytics = (days = 30) => {
  const sales = getSales()
  const { start } = getDateRange(days)

  const recentSales = sales.filter((sale) => new Date(sale.date) >= start)

  const totalSales = recentSales.length
  const totalRevenue = recentSales.reduce((sum, sale) => sum + sale.total, 0)
  const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0

  // Daily sales data
  const dailySales = new Map<string, { sales: number; revenue: number }>()

  for (let d = new Date(start); d <= new Date(); d.setDate(d.getDate() + 1)) {
    const dateStr = formatDate(d)
    dailySales.set(dateStr, { sales: 0, revenue: 0 })
  }

  recentSales.forEach((sale) => {
    const dateStr = formatDate(new Date(sale.date))
    const current = dailySales.get(dateStr) || { sales: 0, revenue: 0 }
    dailySales.set(dateStr, {
      sales: current.sales + 1,
      revenue: current.revenue + sale.total,
    })
  })

  const chartData = Array.from(dailySales.entries()).map(([date, data]) => ({
    date,
    sales: data.sales,
    revenue: data.revenue,
  }))

  return {
    totalSales,
    totalRevenue,
    averageSale,
    chartData,
  }
}

export const getTopProducts = (days = 30) => {
  const sales = getSales()
  const { start } = getDateRange(days)

  const recentSales = sales.filter((sale) => new Date(sale.date) >= start)
  const productSales = new Map<string, { quantity: number; revenue: number; product: Product }>()

  recentSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const current = productSales.get(item.product.id) || {
        quantity: 0,
        revenue: 0,
        product: item.product,
      }
      productSales.set(item.product.id, {
        quantity: current.quantity + item.quantity,
        revenue: current.revenue + item.product.price * item.quantity,
        product: item.product,
      })
    })
  })

  return Array.from(productSales.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)
}

export const getCategoryAnalytics = (days = 30) => {
  const sales = getSales()
  const { start } = getDateRange(days)

  const recentSales = sales.filter((sale) => new Date(sale.date) >= start)
  const categoryData = new Map<string, { quantity: number; revenue: number }>()

  recentSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const current = categoryData.get(item.product.category) || { quantity: 0, revenue: 0 }
      categoryData.set(item.product.category, {
        quantity: current.quantity + item.quantity,
        revenue: current.revenue + item.product.price * item.quantity,
      })
    })
  })

  return Array.from(categoryData.entries())
    .map(([category, data]) => ({
      category,
      quantity: data.quantity,
      revenue: data.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

export const getPaymentMethodAnalytics = (days = 30) => {
  const sales = getSales()
  const { start } = getDateRange(days)

  const recentSales = sales.filter((sale) => new Date(sale.date) >= start)
  const paymentData = new Map<string, { count: number; revenue: number }>()

  recentSales.forEach((sale) => {
    const current = paymentData.get(sale.paymentMethod) || { count: 0, revenue: 0 }
    paymentData.set(sale.paymentMethod, {
      count: current.count + 1,
      revenue: current.revenue + sale.total,
    })
  })

  return Array.from(paymentData.entries()).map(([method, data]) => ({
    method,
    count: data.count,
    revenue: data.revenue,
    percentage: recentSales.length > 0 ? (data.count / recentSales.length) * 100 : 0,
  }))
}
