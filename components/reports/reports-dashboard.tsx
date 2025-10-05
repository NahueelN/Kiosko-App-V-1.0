"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SalesChart } from "./sales-chart"
import { TopProducts } from "./top-products"
import { CategoryChart } from "./category-chart"
import { getSalesAnalytics, getTopProducts, getCategoryAnalytics, getPaymentMethodAnalytics } from "@/lib/analytics"
import { DollarSign, ShoppingCart, TrendingUp, Users, Download, Calendar } from "lucide-react"

export function ReportsDashboard() {
  const [timeRange, setTimeRange] = useState("30")
  const [analytics, setAnalytics] = useState<any>(null)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [paymentData, setPaymentData] = useState<any[]>([])

  useEffect(() => {
    const days = Number.parseInt(timeRange)
    setAnalytics(getSalesAnalytics(days))
    setTopProducts(getTopProducts(days))
    setCategoryData(getCategoryAnalytics(days))
    setPaymentData(getPaymentMethodAnalytics(days))
  }, [timeRange])

  const exportData = () => {
    const data = {
      analytics,
      topProducts,
      categoryData,
      paymentData,
      exportDate: new Date().toISOString(),
      timeRange: `${timeRange} días`,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte-ventas-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!analytics) {
    return <div>Cargando reportes...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header with controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Panel de Reportes</h2>
          <p className="text-muted-foreground">Análisis de ventas y rendimiento</p>
        </div>

        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Últimos 7 días</SelectItem>
              <SelectItem value="30">Últimos 30 días</SelectItem>
              <SelectItem value="90">Últimos 90 días</SelectItem>
              <SelectItem value="365">Último año</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={exportData} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ingresos Totales</p>
                <p className="text-2xl font-bold">${analytics.totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Ventas</p>
                <p className="text-2xl font-bold">{analytics.totalSales}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-chart-3" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Venta Promedio</p>
                <p className="text-2xl font-bold">${analytics.averageSale.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-chart-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Productos Vendidos</p>
                <p className="text-2xl font-bold">{topProducts.reduce((sum, p) => sum + p.quantity, 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart data={analytics.chartData} />
        <CategoryChart data={categoryData} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopProducts products={topProducts} />

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Métodos de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            {paymentData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No hay datos de pagos</p>
              </div>
            ) : (
              <div className="space-y-4">
                {paymentData.map((method) => (
                  <div key={method.method} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium capitalize">{method.method}</p>
                      <p className="text-sm text-muted-foreground">{method.count} transacciones</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${method.revenue.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">{method.percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
