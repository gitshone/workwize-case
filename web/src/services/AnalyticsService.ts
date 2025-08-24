import { BaseApiService } from './BaseApiService';
import { AnalyticsResponse } from '../types';

export class AnalyticsService extends BaseApiService {
  async getAnalytics(
    startDate?: string,
    endDate?: string
  ): Promise<AnalyticsResponse> {
    const params: Record<string, any> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;

    const response = await this.getPaginated<AnalyticsResponse>(
      '/analytics',
      params
    );
    return response.data;
  }
}
