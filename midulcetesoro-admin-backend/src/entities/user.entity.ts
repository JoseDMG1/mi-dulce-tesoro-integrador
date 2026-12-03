import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity()
export class User {
  @PrimaryColumn({
    type: 'varchar',
    length: 36
  })
  id!: string

  @Column({
    type: 'varchar',
    length: 255,
    unique: true
  })
  email!: string

  @Column({
    type: 'varchar',
    length: 255
  })
  passwordHash!: string

  @Column({
    type: 'varchar',
    length: 50,
    default: 'user'
  })
  role!: string

  @Column({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP'
  })
  createdAt!: Date
}
