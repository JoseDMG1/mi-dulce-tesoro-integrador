import { ProductRepository } from "../domain/repositories/product.repository";

export class ListProductUseCase {
  constructor (private readonly productRepository: ProductRepository) {}
  
  public async invoke ({
    categoryId
  }: {
    categoryId?: string
  }) {
    const productsFound = await this.productRepository.listProducts({
      category: categoryId
    })

    return productsFound
  }
}