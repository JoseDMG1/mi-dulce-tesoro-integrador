import { DataSource } from "typeorm";
import { Environments } from "../environments";
import { SaleHistory } from "../entities/sale-history.entity";
import { Product } from "../entities/product.entity";
import { Category } from "../entities/category.entity";
import { Loggerfy } from "loggerfy";
import { PaymentMethod } from "../entities/payment-method.entity";
import { PaymentType } from "../entities/payment-type.entity";
import { SaleProduct } from "../entities/sale-product.entity";
import { Sale } from "../entities/sale.entity";
import { Expense } from '../entities/expense.entity';
import { User } from '../entities/user.entity';

const logger = new Loggerfy()

export class AppDataSource {
  private static database: DataSource

  private constructor () {}

  public static async createInstance(): Promise<DataSource> {
    try {
      if (!this.database) {
        this.database = await new DataSource({
          type: "mysql",
          host: Environments.DATABASE_HOST,
          port: Number(Environments.DATABASE_PORT),
          username: Environments.DATABASE_USERNAME,
          password: Environments.DATABASE_PASSWORD,
          database: Environments.DATABASE_NAME,
          charset: 'utf8mb4',
          logging: false,
          timezone: 'Z',
          synchronize: false,
          entities: [
            SaleHistory,
            Product,
            Category,
            PaymentMethod,
            PaymentType,
            SaleProduct,
            Sale,
            Expense,
            User
          ],
          extra: {
            connectionLimit: 3
          }
        }).initialize()
      }

      return AppDataSource.database
    } catch (err) {
      const error = err as Error
      logger
        .error()
        .setCode('AppDataSource.createInstance')
        .setDetail('Error initializing database connection')
        .setMessage('Error initializing database connection')
        .setMetadata({
          message: error.message,
        })
        .write()
      
      throw new Error('Error initializing database');
    }
  }

  public static getInstance(): DataSource {
    if (!this.database || !this.database.isInitialized) {
      throw new Error('Database has not been initialized. Call AppDataSource.createInstance() first.');
    }

    return this.database;
  }
}