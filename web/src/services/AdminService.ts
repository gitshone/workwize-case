import { BaseApiService } from './BaseApiService';

export class AdminService extends BaseApiService {
  async acceptBooking(bookingId: number): Promise<void> {
    await this.api.post(`/admin/bookings/${bookingId}/accept`);
  }

  async declineBooking(bookingId: number): Promise<void> {
    await this.api.post(`/admin/bookings/${bookingId}/decline`);
  }
}
