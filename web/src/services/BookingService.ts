import { BaseApiService } from './BaseApiService';
import { Booking, PaginatedResponse, CreateBookingData } from '../types';

export class BookingService extends BaseApiService {
  async getBookings(
    filters?: any & { page?: number; per_page?: number }
  ): Promise<PaginatedResponse<Booking>> {
    const response = await this.getPaginated<PaginatedResponse<Booking>>(
      '/bookings',
      filters
    );
    return response.data;
  }

  async getMyBookings(filters?: any): Promise<PaginatedResponse<Booking>> {
    const response = await this.getPaginated<PaginatedResponse<Booking>>(
      '/bookings',
      filters
    );
    return response.data;
  }

  async getBooking(id: number): Promise<Booking> {
    const response = await this.getResource<{ booking: Booking }>(
      `/bookings/${id}`
    );
    return response.data.booking;
  }

  async createBooking(data: CreateBookingData): Promise<Booking> {
    const response = await this.createResource<{ booking: Booking }>(
      '/bookings',
      data
    );
    return response.data.booking;
  }

  async updateBooking(
    id: number,
    data: Partial<CreateBookingData>
  ): Promise<Booking> {
    const response = await this.updateResource<{ booking: Booking }>(
      `/bookings/${id}`,
      data
    );
    return response.data.booking;
  }

  async deleteBooking(id: number): Promise<void> {
    await this.deleteResource(`/bookings/${id}`);
  }

  async cancelBooking(id: number): Promise<Booking> {
    const response = await this.api.post(`/bookings/${id}/cancel`);
    return response.data.booking;
  }
}
