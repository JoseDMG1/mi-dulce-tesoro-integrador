import { CategoryRepository } from "../domain/repositories/category.repository";

export class ListCategoryUseCase {
  constructor (private readonly categoryRepository: CategoryRepository) {}
  
  public async invoke () {
    const categoriesFound = await this.categoryRepository.listCategories()

    return categoriesFound
  }
}