import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm'
import { Sale } from './sale.entity';

@Entity()
export class PaymentMethod {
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

  @OneToMany(() => Sale, (sale) => sale.paymentMethodId)
  sales!: Sale[]
}