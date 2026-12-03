import { SaleHistoryModel } from '../core/domain/models/sale-history.model'
import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity()
export class SaleHistory implements SaleHistoryModel {
  @PrimaryColumn({
    type: 'varchar',
    length: 255
  })
  id!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  ticketCode!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  productName!: string

  @Column({
    type: 'double'
  })
  productPrice!: number

  @Column({
    type: 'varchar',
    length: 255
  })
  productCategoryName!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  paymentMethodName!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  paymentTypeName!: string

  @Column({
    type: 'timestamp'
  })
  registerDatetime!: Date

  @Column({
    type: 'int'
  })
  productQuantity!: number

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true
  })
  dni?: string

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true
  })
  ruc?: string
}