import axios, { type AxiosResponse } from "axios";

// API configuration and services for Mi Dulce Tesoro
const API_BASE_URL = `${(import.meta.env.VITE_API_URL || '')}/api/v1`;

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignInApiResponse {
  code: string;
  message: string;
  data: {
    token: string;
    refreshToken: string;
  };
}

export interface SignInResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    refreshToken: string;
    user?: {
      id: string;
      email: string;
      name: string;
      role: string;
    };
  };
  error?: string;
}

// Sale History Types
export interface SaleHistory {
  id: string;
  paymentMethodName: string;
  paymentTypeName: string;
  productCategoryName: string;
  productName: string;
  productPrice: number;
  productQuantity: number;
  registerDateTime: string;
  ticketCode: string;
  registerDatetime: string;
}

export interface SaleHistoryResponse {
  code: string;
  message: string;
  data: SaleHistory[];
}

export interface SaleHistoryParams {
  date: string;
  limit?: number;
  page?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  img: string;
  price: number;
}

export interface ProductsResponse {
  code: string;
  message: string;
  data: Product[];
}

export interface ProductsParams {
  categoryId?: string;
}

// Category Types
export interface Category {
  id: string;
  name: string
}

export interface CategoriesResponse {
  code: string;
  message: string;
  data: Category[];
}

export interface Expense {
  id: string;
  user: string;
  registerDatetime: string;
  amount: number;
  location: string;
  source: string;
  description: string;
}

export interface ExpenseStatistics {
  totalAmount: number;
  totalCount: number;
}

export class ApiService {
  private static baseUrl = API_BASE_URL;

  static async signIn(credentials: SignInRequest): Promise<SignInResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/signin`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data: SignInApiResponse = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || 'Error en el servidor',
        };
      }

      // Verificar si la operación fue exitosa según la API
      if (data.code === 'OPERATION_SUCCESSFUL') {
        // En modo mock el token no es un JWT, así que creamos un usuario genérico
        const userInfo: { id: string; email: string; name: string; role: string } = {
          id: 'mock-user',
          email: credentials.email,
          name: credentials.email?.split('@')[0] || 'Usuario',
          role: 'owner',
        };

        return {
          success: true,
          message: data.message,
          data: {
            token: data.data.token,
            
            refreshToken: data.data.refreshToken,
            user: userInfo,
          },
        };
      } else {
        return {
          success: false,
          error: data.message || 'Error en la autenticación',
        };
      }
    } catch (error) {
      console.error('Error en signin:', error);
      return {
        success: false,
        error: 'Error de conexión. Verifica tu conexión a internet.',
      };
    }
  }

  static async requestPasswordChange(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/request-password-change`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        return {
          success: false,
          error: data.message || 'Error en el servidor',
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Error en requestPasswordChange:', error);
      return {
        success: false,
        error: 'Error de conexión. Verifica tu conexión a internet.',
      };
    }
  }

  // Sale History API
  static async getSaleHistory(params: SaleHistoryParams): Promise<{ success: boolean; data?: SaleHistory[]; error?: string }> {
    try {
      const queryParams = new URLSearchParams({
        date: params.date,
        ...(params.limit && { limit: params.limit.toString() }),
        ...(params.page && { page: params.page.toString() }),
      });

      const response = await this.authenticatedRequest(`/sale-histories?${queryParams}`);

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SaleHistoryResponse = response.data;

      if (data.code === 'OPERATION_SUCCESSFUL') {
        return {
          success: true,
          // @ts-expect-error asd
          data,
        };
      } else {
        return {
          success: false,
          error: data.message || 'Error al obtener el historial de ventas',
        }
      }

    } catch (error) {
      console.error('Error fetching sale history', error);
      return {
        success: false,
        error: 'Error de conexión al obtener historial de ventas',
      };
    }
  }

  // Products API
  static async getProducts(categoryId?: string): Promise<Product[]> {
    try {
      const queryParams = new URLSearchParams();
      if (categoryId) {
        queryParams.append('categoryId', categoryId);
      }

      const url = queryParams.toString() ? `products?${queryParams}` : '/products';
      const response = await this.authenticatedRequest(url);

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ProductsResponse = response.data;

      if (data.code === 'OPERATION_SUCCESSFUL') {
        return data.data
      } else {
        return []
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      return []
    }
  }

  // Categories API
  static async getCategories(): Promise<Category[]> {
    try {
      const response = await this.authenticatedRequest('/categories');

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CategoriesResponse = response.data;

      if (data.code === 'OPERATION_SUCCESSFUL') {
        return data.data
      } else {
        return []
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      return []
    }
  }

  // Expenses API
  static async createExpense(expense: {
    user: string;
    amount: number;
    location: string;
    source: string;
    description: string;
  }): Promise<boolean> {
    try {
      const authHeaders = this.getAuthHeaders();

      const response = await axios.post(
        `${this.baseUrl}/expenses`,
        expense,
        { headers: authHeaders }
      );

      const data = response.data;

      if (data.code === "OPERATION_SUCCESSFUL") {
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error creating expense: ", error);
      return false;
    }
  }

  static async getExpenses(date: string): Promise<Expense[]> {
    try {
      const response = await this.authenticatedRequest(`/expenses?date=${date}`);

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = response.data as { code: string; message: string; data: Expense[] };

      if (data.code === "OPERATION_SUCCESSFUL") {
        return data.data;
      } else {
        return [];
      }

    } catch (error) {
      console.error("Error fetching expenses: ", error)
      return []
    }
  }

  static async getExpenseStatistics(date: string, range: "day" | "month"): Promise<ExpenseStatistics | null> {
    try {
      const response = await this.authenticatedRequest(
        `/expenses/statistics?date=${date}&reportTimeRange=${range}`
      );

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = response.data as { code: string; message: string; data: ExpenseStatistics };

      if (data.code === "OPERATION_SUCCESSFUL") {
        return data.data;
      }
      return null;
    } catch (error) {
      console.error("Error fetching expense statistics:", error)
      return null;
    }
  }

  // Método para almacenar los tokens de autenticación
  static setAuthTokens(tokens: { token: string; refreshToken: string }): void {
    localStorage.setItem('token', tokens.token)
    localStorage.setItem('refresh_token', tokens.refreshToken)
  }

  // Método para obtener el token de acceso
  static getToken(): string | null {
    return localStorage.getItem('token')
  }

  // Método para obtener el token de refresh
  static getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token')
  }

  // Método para eliminar todos los tokens de autenticación
  static removeAuthTokens(): void {
    localStorage.removeItem('token')
    localStorage.removeItem('refresh_token')
  }

  // Método para verificar si el usuario está autenticado
  static async isAuthenticated(): Promise<boolean> {
    const token = this.getToken();
    // idToken removed in v2

    if (!token) {
      return false
    }

    try {
      const response = await this.validateUserRequest()

      return response.data.data.isValid
    } catch {
      return false
    }
  }

  // Método para obtener headers de autorización para futuras peticiones
  static getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    // idToken removed in v2
    const headers: { [key: string]: string } = {};

    if (token) headers['Authorization'] = `Bearer ${token}`;
    

    return headers;
  }

  // Método para hacer peticiones autenticadas (para futuras implementaciones)
  static async authenticatedRequest(endpoint: string): Promise<AxiosResponse> {
    const authHeaders = this.getAuthHeaders();


    const response = await axios.get(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Authorization': authHeaders.Authorization,
        
      }
    })

    return response
  }

  static async validateUserRequest(): Promise<AxiosResponse> {
    const authHeaders = this.getAuthHeaders();

    const response = await axios.get(`${this.baseUrl}/validate`, {
      headers: {
        'Authorization': authHeaders.Authorization,
        
      }
    })

    return response
  }

  static async getStatisticRequest({
    date,
    reportTimeRange,
    productName,
    categoryName
  }: {
    date: string
    reportTimeRange: 'month' | 'day'
    productName?: string
    categoryName?: string
  }): Promise<AxiosResponse> {
    const authHeaders = this.getAuthHeaders();

    const response = await axios.get(`${this.baseUrl}/statistics?date=${date}&reportTimeRange=${reportTimeRange}&reportType=money${categoryName ? `&categoryName=${categoryName}` : ''}${productName ? `&productName=${productName}` : ''}`, {
      headers: {
        'Authorization': authHeaders.Authorization,
        
      }
    })

    return response
  }
}