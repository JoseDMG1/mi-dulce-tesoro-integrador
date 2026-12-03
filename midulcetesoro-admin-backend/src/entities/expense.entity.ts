import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity()
export class Expense {
  @PrimaryColumn({
    type: 'varchar',
    length: 255,
    unique: true
  })
  id!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  user!: string

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP'
  })
  registerDatetime!: Date

  @Column({
    type: 'double'
  })
  amount!: number

  @Column({
    type: 'varchar',
    length: 255
  })
  location!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  source!: string

  @Column({
    type: 'text'
  })
  description!: string
}