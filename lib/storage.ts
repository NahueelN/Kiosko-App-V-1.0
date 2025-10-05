import type { Product, Sale } from "./types"

const PRODUCTS_KEY = "kiosk_products"
const SALES_KEY = "kiosk_sales"

// Products management
export const getProducts = (): Product[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(PRODUCTS_KEY)
  return stored ? JSON.parse(stored) : getDefaultProducts()
}

export const saveProducts = (products: Product[]): void => {
  if (typeof window === "undefined") return
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products))
}

export const updateProductStock = (productId: string, newStock: number): void => {
  const products = getProducts()
  const productIndex = products.findIndex((p) => p.id === productId)
  if (productIndex !== -1) {
    products[productIndex].stock = newStock
    saveProducts(products)
  }
}

// Sales management
export const getSales = (): Sale[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(SALES_KEY)
  return stored ? JSON.parse(stored) : []
}

export const saveSale = (sale: Sale): void => {
  if (typeof window === "undefined") return
  const sales = getSales()
  sales.push(sale)
  localStorage.setItem(SALES_KEY, JSON.stringify(sales))

  // Update stock for sold items
  sale.items.forEach((item) => {
    updateProductStock(item.product.id, item.product.stock - item.quantity)
  })
}

export const clearDailySales = (): void => {
  if (typeof window === "undefined") return
  const sales = getSales()
  const today = new Date().toDateString()

  // Keep only sales that are not from today
  const filteredSales = sales.filter((sale) => new Date(sale.date).toDateString() !== today)

  localStorage.setItem(SALES_KEY, JSON.stringify(filteredSales))
}

// Default products for demo
const getDefaultProducts = (): Product[] => [
  {
    id: "1",
    name: "Coca Cola 500ml",
    price: 2.5,
    stock: 50,
    category: "Bebidas",
    barcode: "7501055363057",
  },
  {
    id: "2",
    name: "Papas Sabritas",
    price: 1.8,
    stock: 30,
    category: "Snacks",
    barcode: "7501011115552",
  },
  {
    id: "3",
    name: "Pan Bimbo",
    price: 3.2,
    stock: 20,
    category: "Panadería",
    barcode: "7501030400016",
  },
  {
    id: "4",
    name: "Leche Lala 1L",
    price: 4.5,
    stock: 25,
    category: "Lácteos",
    barcode: "7501020206043",
  },
  {
    id: "5",
    name: "Galletas Oreo",
    price: 2.8,
    stock: 40,
    category: "Snacks",
    barcode: "7622210951045",
  },
]
