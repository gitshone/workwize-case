import { AuthService } from './AuthService';
import { WorkspaceService } from './WorkspaceService';
import { BookingService } from './BookingService';
import { AdminService } from './AdminService';
import { AnalyticsService } from './AnalyticsService';

/**
 * Main API Service that composes all individual domain services
 * Uses composition pattern for better modularity and testability
 */
export class ApiService {
  public readonly auth: AuthService;
  public readonly workspaces: WorkspaceService;
  public readonly bookings: BookingService;
  public readonly admin: AdminService;
  public readonly analytics: AnalyticsService;

  constructor() {
    this.auth = new AuthService();
    this.workspaces = new WorkspaceService();
    this.bookings = new BookingService();
    this.admin = new AdminService();
    this.analytics = new AnalyticsService();
  }

  // Convenience methods for backward compatibility
  // These delegate to the appropriate service using arrow functions

  // Auth methods
  login = async (credentials: any) => this.auth.login(credentials);
  register = async (credentials: any) => this.auth.register(credentials);
  logout = async () => this.auth.logout();
  getCurrentUser = async () => this.auth.getCurrentUser();

  // Workspace methods
  getWorkspaces = async (filters?: any) =>
    this.workspaces.getWorkspaces(filters);
  getWorkspace = async (id: number) => this.workspaces.getWorkspace(id);
  createWorkspace = async (data: any) => this.workspaces.createWorkspace(data);
  updateWorkspace = async (id: number, data: any) =>
    this.workspaces.updateWorkspace(id, data);
  deleteWorkspace = async (id: number) => this.workspaces.deleteWorkspace(id);
  checkWorkspaceAvailability = async (
    id: number,
    startDate: string,
    endDate: string
  ) => this.workspaces.checkWorkspaceAvailability(id, startDate, endDate);

  // Booking methods
  getBookings = async (filters?: any) => this.bookings.getBookings(filters);
  getMyBookings = async (filters?: any) => this.bookings.getMyBookings(filters);
  getBooking = async (id: number) => this.bookings.getBooking(id);
  createBooking = async (data: any) => this.bookings.createBooking(data);
  updateBooking = async (id: number, data: any) =>
    this.bookings.updateBooking(id, data);
  deleteBooking = async (id: number) => this.bookings.deleteBooking(id);
  cancelBooking = async (id: number) => this.bookings.cancelBooking(id);

  // Admin methods
  acceptBooking = async (bookingId: number) =>
    this.admin.acceptBooking(bookingId);
  declineBooking = async (bookingId: number) =>
    this.admin.declineBooking(bookingId);

  // Analytics methods
  getAnalytics = async (startDate?: string, endDate?: string) =>
    this.analytics.getAnalytics(startDate, endDate);
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
