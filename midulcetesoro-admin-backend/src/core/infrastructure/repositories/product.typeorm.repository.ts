import { Product } from '../../domain/models/product';
import { AppDataSource } from '../../../clients/data-source';
import { Product as ProductEntity } from '../../../entities/product.entity'
import { ProductRepository } from '../../domain/repositories/product.repository';
import { Messages } from '../../../utils/constants/messages';
import { Loggerfy } from 'loggerfy';

const logger = new Loggerfy()

export class ProductTypeOrmRepository implements ProductRepository {
  async listProducts({ category }: { category?: string }): Promise<Product[]> {
    try {
      const dataSource = AppDataSource.getInstance()
      const productRepository = dataSource.getRepository(ProductEntity)
      const productsFound = await productRepository.find({
        relations: {
          category: true
        },
        order: {
          name: 'ASC'
        },
        where: category ? {
          category: {
            id: category
          }
        } : undefined
      })

      return productsFound.map(productEntity => {
        return {
          id: productEntity.id,
          name: productEntity.name,
          category: productEntity.category.name,
          img: productEntity.img,
          price: productEntity.price
        }
      })
    } catch (err) {
      console.log(err)
      const error = err as Error
      logger
        .error()
        .setCode('ProductTypeOrmRepository.listProducts')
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