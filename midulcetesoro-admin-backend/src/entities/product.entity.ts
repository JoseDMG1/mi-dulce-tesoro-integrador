import { Column, Entity, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm'
import { Category } from './category.entity'
import { SaleProduct } from './sale-product.entity'

@Entity()
export class Product {
  @PrimaryColumn({
    type: 'varchar',
    length: 255
  })
  id!: string

  @Column({
    type: 'varchar',
    length: 255,
    unique: true
  })
  name!: string

  @Column({
    type: 'double'
  })
  price!: number

  @Column({
    type: 'varchar',
    length: 255,
    default: '/images/product-default.png'
  })
  img!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  categoryId!: string

  @ManyToOne(() => Category, (category) => category.products)
  category!: Category

  @OneToMany(() => SaleProduct, (saleProduct) => saleProduct.product)
  saleProducts!: SaleProduct[]
}