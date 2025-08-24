import { BaseApiService } from './BaseApiService';
import {
  Workspace,
  PaginatedResponse,
  CreateWorkspaceData,
  WorkspaceFilters,
  Booking,
} from '../types';

export class WorkspaceService extends BaseApiService {
  async getWorkspaces(
    filters?: WorkspaceFilters & { page?: number; per_page?: number }
  ): Promise<PaginatedResponse<Workspace>> {
    const response = await this.getPaginated<PaginatedResponse<Workspace>>(
      '/workspaces',
      filters
    );
    return response.data;
  }

  async getWorkspace(id: number): Promise<Workspace> {
    const response = await this.getResource<{ workspace: Workspace }>(
      `/workspaces/${id}`
    );
    return response.data.workspace;
  }

  async createWorkspace(data: CreateWorkspaceData): Promise<Workspace> {
    const response = await this.createResource<{ workspace: Workspace }>(
      '/workspaces',
      data
    );
    return response.data.workspace;
  }

  async updateWorkspace(
    id: number,
    data: Partial<CreateWorkspaceData>
  ): Promise<Workspace> {
    const response = await this.updateResource<{ workspace: Workspace }>(
      `/workspaces/${id}`,
      data
    );
    return response.data.workspace;
  }

  async deleteWorkspace(id: number): Promise<void> {
    await this.deleteResource(`/workspaces/${id}`);
  }

  async checkWorkspaceAvailability(
    id: number,
    startDate: string,
    endDate: string
  ): Promise<{
    available: boolean;
    conflicting_bookings: Booking[];
  }> {
    const response = await this.api.get(`/workspaces/${id}/availability`, {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  }
}
