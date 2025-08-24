import { BaseApiService } from './BaseApiService';
import {
  User,
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from '../types';

export class AuthService extends BaseApiService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.createResource<AuthResponse>(
      '/auth/login',
      credentials
    );
    return response.data;
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await this.createResource<AuthResponse>(
      '/auth/register',
      credentials
    );
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.getResource<{ user: User }>('/auth/me');
    return response.data.user;
  }
}
