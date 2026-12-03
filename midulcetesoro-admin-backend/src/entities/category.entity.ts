import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm'
import { Product } from './product.entity';

@Entity()
export class Category {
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

  @OneToMany(() => Product, (product) => product.id)
  products!: Product[]
}