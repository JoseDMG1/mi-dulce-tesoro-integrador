import { Loggerfy } from "loggerfy"
import { AppDataSource } from "../../../clients/data-source"
import { Category as CategoryEntity } from "../../../entities/category.entity"
import { Messages } from "../../../utils/constants/messages"
import { Category } from "../../domain/models/category"
import { CategoryRepository } from "../../domain/repositories/category.repository"

const logger = new Loggerfy()

export class CategoryTypeOrmRepository implements CategoryRepository {
  async listCategories(): Promise<Category[]> {
    try {
      const dataSource = AppDataSource.getInstance()
      const categoryRepository = dataSource.getRepository(CategoryEntity)
      const categoriesFound = await categoryRepository.find({
        order: {
          name: 'ASC'
        }
      })

      return categoriesFound.map(category => {
        return {
          id: category.id,
          name: category.name
        }
      })
    } catch (err) {
      console.log(err)
      const error = err as Error
      logger
        .error()
        .setCode('CategoryTypeOrmRepository.listCategories')
        .setDetail('Error processing request')
        .setMessage('Error processing request')
        .setMetadata({
          message: error.message
        })
        .write()


      throw new Error(Messages.UNCONTROLLER_ERROR)
    }
  }
}