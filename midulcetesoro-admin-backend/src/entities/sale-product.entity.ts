import { Column, Entity, ManyToOne, PrimaryColumn } from 'typeorm'
import { Sale } from './sale.entity'
import { Product } from './product.entity'

@Entity()
export class SaleProduct {
  @PrimaryColumn({
    type: 'varchar',
    length: 255
  })
  id!: string

  @Column({
    type: 'int'
  })
  saleId!: number

  @Column({
    type: 'varchar',
    length: 255
  })
  productId!: string

  @Column({
    type: 'int'
  })
  productQuantity!: number

  @ManyToOne(() => Sale, (sale) => sale.saleProducts)
  sale!: Sale

  @ManyToOne(() => Product, (product) => product.saleProducts)
  product!: Product
}