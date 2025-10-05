"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { getSales, clearDailySales } from "@/lib/storage"
import type { Sale } from "@/lib/types"
import { Calendar, DollarSign, Package, FileText, RotateCcw } from "lucide-react"

export function DailyClose() {
  const [todaySales, setTodaySales] = useState<Sale[]>([])
  const [showCloseModal, setShowCloseModal] = useState(false)

  useEffect(() => {
    loadTodaySales()
  }, [])

  const loadTodaySales = () => {
    const allSales = getSales()
    const today = new Date().toDateString()
    const todaysSales = allSales.filter((sale) => new Date(sale.date).toDateString() === today)
    setTodaySales(todaysSales)
  }

  const totalSales = todaySales.reduce((sum, sale) => sum + sale.total, 0)
  const totalProducts = todaySales.reduce(
    (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  )

  const handleGenerateClose = () => {
    setShowCloseModal(true)
  }

  const handleConfirmClose = () => {
    clearDailySales()
    setTodaySales([])
    setShowCloseModal(false)
    alert("Cierre de caja generado. Conteo reiniciado para mañana.")
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Cierre de Caja Diario
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-primary/5">
              <CardContent className="p-4 text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-sm text-muted-foreground">Total Ventas del Día</p>
                <p className="text-2xl font-bold text-primary">${totalSales.toFixed(2)}</p>
              </CardContent>
            </Card>

            <Card className="bg-secondary/5">
              <CardContent className="p-4 text-center">
                <Package className="h-8 w-8 mx-auto mb-2 text-secondary-foreground" />
                <p className="text-sm text-muted-foreground">Productos Vendidos</p>
                <p className="text-2xl font-bold">{totalProducts}</p>
              </CardContent>
            </Card>

            <Card className="bg-muted/5">
              <CardContent className="p-4 text-center">
                <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Número de Ventas</p>
                <p className="text-2xl font-bold">{todaySales.length}</p>
              </CardContent>
            </Card>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-4">Últimas Ventas del Día</h3>
            {todaySales.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No hay ventas registradas hoy</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {todaySales
                  .slice(-10)
                  .reverse()
                  .map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div>
                        <p className="font-medium">
                          {new Date(sale.date).toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        <p className="text-sm text-muted-foreground">{sale.items.length} productos</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="text-lg font-bold">
                          ${sale.total.toFixed(2)}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="text-center">
            <Button onClick={handleGenerateClose} size="lg" className="h-12 px-8" disabled={todaySales.length === 0}>
              <RotateCcw className="h-5 w-5 mr-2" />
              Generar Cierre de Caja
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Close confirmation modal */}
      {showCloseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center">Confirmar Cierre de Caja</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-lg">Resumen del día:</p>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-bold text-xl text-primary">${totalSales.toFixed(2)} en ventas</p>
                  <p>{totalProducts} productos vendidos</p>
                  <p>{todaySales.length} transacciones</p>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Al confirmar, se reiniciará el conteo para el día siguiente.
                </p>
              </div>

              <div className="flex gap-3">
                <Button onClick={handleConfirmClose} className="flex-1">
                  Confirmar Cierre
                </Button>
                <Button onClick={() => setShowCloseModal(false)} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
