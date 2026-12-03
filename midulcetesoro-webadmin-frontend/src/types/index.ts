export interface User {
  email: string;
  role: 'admin' | 'manager' | 'user';
}

export interface SaleHistory {
  id: string;
  paymentMethodName: string;
  paymentTypeName: string;
  productCategoryName: string;
  productName: string;
  productPrice: number;
  productQuantity: number;
  registerDateTime: string;
  ticketCode: string;
}

export interface Sale {
  id: string;
  date: string;
  amount: number;
  customerName: string;
  product: string;
  category: string;
  paymentMethod: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  img: string;
  price: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface DailySummary {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
}

export interface CategorySales {
  category: string;
  amount: number;
  orders: number;
  percentage: number;
}

export interface MonthlyReport {
  products: ProductReport[]
  paymentMethods: PaymentMethod[]
}

interface ProductReport {
  productName: string
  totalQuantitySale: string
  totalAmountSale: number
}

interface PaymentMethod {
  paymentMethodName: string
  totalQuantitySale: number
  totalAmountSale: number
}


// API Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface SignInResponse {
  user: AuthUser;
  token: string;
}