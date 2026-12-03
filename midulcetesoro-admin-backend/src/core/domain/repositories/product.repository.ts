import { Product } from '../models/product'

export interface ProductRepository {
  listProducts ({
    category
  }: {
    category?: string
  }): Promise<Product[]>
}