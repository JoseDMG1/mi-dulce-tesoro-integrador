// Data service to handle real API data and provide compatibility with existing components
import { ApiService } from './api';
import type { SaleHistory, Product, Category } from './api';
import type { DailySummary, MonthlyReport } from '../types';

export class DataService {
  // Get sales for a specific date
  static async getSalesForDate({ date, limit, page }: { date: string; limit?: number; page?: number }): Promise<SaleHistory[]> {
    try {
      const response = await ApiService.getSaleHistory({ date, limit, page });
      if (response.success && response.data) {
        // @ts-expect-error thow
        return response.data.data;
      }

      console.warn('Failed to fetch sales data:', response.error);
      return [];
    } catch (error) {
      console.error('Error fetching sales for date:', error);
      return [];
    }
  }

  // Get daily summary
  static getDailySummary(sales: SaleHistory[]): DailySummary {
    try {
      const totalSales = sales.reduce((sum, sale) => sum + (sale.productPrice * sale.productQuantity), 0);
      const totalOrders = sales.length;
      const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

      // Calculate top category
      const categoryCount: { [key: string]: number } = {};
      sales.forEach(sale => {
        categoryCount[sale.productCategoryName] = (categoryCount[sale.productCategoryName] || 0) + 1;
      });

      return {
        totalSales,
        totalOrders,
        averageOrderValue
      };
    } catch (error) {
      console.error('Error calculating daily summary:', error);
      return {
        totalSales: 0,
        totalOrders: 0,
        averageOrderValue: 0
      };
    }
  }

  static getActualDate(month: number, year: number) {
    const filterDate = `${year}-${month}-01`

    return filterDate
  }

  // Get monthly report
  static async getMonthlyReport(month: number, year: number, categoryName?: string): Promise<MonthlyReport> {
    try {
      const date = this.getActualDate(month, year)

      const statistics = await ApiService.getStatisticRequest({
        date,
        reportTimeRange: 'month',
        categoryName
      })

      return statistics.data.data;
    } catch (error) {
      console.error('Error calculating monthly report:', error);
      return {
        paymentMethods: [
          {
            paymentMethodName: '',
            totalAmountSale: 0,
            totalQuantitySale: 0
          }
        ],
        products: [
          {
            productName: '',
            totalAmountSale: 1,
            totalQuantitySale: ''
          }
        ]
      };
    }
  }

  // Get all products
  static async getProducts(categoryId?: string): Promise<Product[]> {
    try {
      const response = await ApiService.getProducts(categoryId);

      return response;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  }

  // Get all categories
  static async getCategories(): Promise<Category[]> {
    try {
      const response = await ApiService.getCategories();

      return response;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  // Get unique categories from sales data
  static getCategoriesFromSales(sales: SaleHistory[]): string[] {
    try {
      const categories = Array.from(new Set(sales.map(sale => sale.productCategoryName)));
      return categories;
    } catch (error) {
      console.error('Error getting categories from sales:', error);
      return [];
    }
  }

  // Get expenses summary (by day or month)
  static async getExpensesSummary(date: string, range: "day" | "month"): Promise<number> {
    try {
      const result = await ApiService.getExpenseStatistics(date, range);

      if (result !== null) {
        return result as unknown as number;
      }

      console.warn("Failed to fetch expenses summary");
      return 0;
    } catch (error) {
      console.error("Error fetching expenses summary:", error);
      return 0;
    }
  }
}