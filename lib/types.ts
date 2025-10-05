export interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
  barcode?: string
  image?: string
  description?: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Sale {
  id: string
  items: CartItem[]
  total: number
  date: string
  paymentMethod: "cash" | "card" | "transfer"
  customerName?: string
}

export interface DailySummary {
  date: string
  totalSales: number
  totalAmount: number
  topProducts: { product: Product; quantity: number }[]
}
