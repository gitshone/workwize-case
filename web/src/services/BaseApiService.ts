import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost/api';

export abstract class BaseApiService {
  protected api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Add auth token to requests if available
    this.api.interceptors.request.use(config => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle auth errors
    this.api.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Helper method for building query parameters
  protected buildQueryParams(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          searchParams.append(key, value.join(','));
        } else {
          searchParams.append(key, String(value));
        }
      }
    });

    return searchParams.toString();
  }

  // Helper method for handling paginated responses
  protected async getPaginated<T>(
    endpoint: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<T>> {
    const queryString = params ? `?${this.buildQueryParams(params)}` : '';
    return this.api.get(`${endpoint}${queryString}`);
  }

  // Helper method for handling single resource responses
  protected async getResource<T>(endpoint: string): Promise<AxiosResponse<T>> {
    return this.api.get(endpoint);
  }

  // Helper method for creating resources
  protected async createResource<T>(
    endpoint: string,
    data: any
  ): Promise<AxiosResponse<T>> {
    return this.api.post(endpoint, data);
  }

  // Helper method for updating resources
  protected async updateResource<T>(
    endpoint: string,
    data: any
  ): Promise<AxiosResponse<T>> {
    return this.api.put(endpoint, data);
  }

  // Helper method for deleting resources
  protected async deleteResource(endpoint: string): Promise<void> {
    await this.api.delete(endpoint);
  }
}
