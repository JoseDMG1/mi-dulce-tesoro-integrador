import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { PaymentMethod } from './payment-method.entity'
import { PaymentType } from './payment-type.entity';
import { SaleProduct } from './sale-product.entity';

@Entity()
export class Sale {
  @PrimaryGeneratedColumn({
    type: 'int'
  })
  id!: number

  @Column({
    type: 'varchar',
    length: 255
  })
  ticketCode!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  paymentMethodId!: string

  @Column({
    type: 'varchar',
    length: 255,
    default: 'B'
  })
  paymentTypeId!: string

  @Column({
    type: 'double'
  })
  taxedOperation!: number

  @Column({
    type: 'double'
  })
  igv!: number

  @Column({
    type: 'double'
  })
  totalAmount!: number

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP'
  })
  registerDatetime!: Date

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

  @ManyToOne(() => PaymentMethod, (paymentMethod) => paymentMethod.sales)
  paymentMethod!: PaymentMethod

  @ManyToOne(() => PaymentType, (paymentType) => paymentType.sales)
  paymentType!: PaymentType

  @OneToMany(() => SaleProduct, (saleProduct) => saleProduct.sale)
  saleProducts!: SaleProduct[]
}