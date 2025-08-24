import { UserRole, BookingStatus } from './enums';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: number;
  name: string;
  location: string;
  capacity: number;
  description?: string;
  amenities: string[];
  hourly_rate: number;
  is_active: boolean;
  image_url?: string;
  created_at: string;
  updated_at: string;
  bookings?: Booking[];
  active_bookings_count?: number;
}

export interface Booking {
  id: number;
  user_id: number;
  workspace_id: number;
  start_time: string;
  end_time: string;
  status: BookingStatus;
  notes?: string;
  total_amount: number;
  duration_hours: number;
  is_active: boolean;
  is_upcoming: boolean;
  created_at: string;
  updated_at: string;
  user?: User;
  workspace?: Workspace;
}

export interface AuthResponse {
  message: string;
  user: User;
  access_token: string;
  token_type: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string;
    last: string;
    prev?: string;
    next?: string;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role?: UserRole;
}

export interface CreateWorkspaceData {
  name: string;
  location: string;
  capacity: number | string;
  description?: string;
  amenities: string[];
  hourly_rate: number | string;
  is_active?: boolean;
  image_url?: string;
}

export interface CreateBookingData {
  workspace_id: number;
  start_time: string;
  end_time: string;
  notes?: string;
}

export interface AnalyticsData {
  user_stats: {
    total_bookings: number;
    active_bookings: string | number;
    pending_bookings: string | number;
    completed_bookings: string | number;
    total_spent: string | number;
  };
  system_stats: {
    total_workspaces: number;
    total_revenue?: string | number;
    total_bookings?: number;
    active_bookings?: string | number;
    bookings_by_status?: Record<string, number>;
    top_workspaces?: Array<{
      id: number;
      name: string;
      bookings_count: number;
    }>;
  };
  recent_activity: {
    recent_bookings: Array<{
      id: number;
      user_id: number;
      workspace_id: number;
      start_time: string;
      end_time: string;
      status: string;
      notes?: string;
      total_amount: string;
      created_at: string;
      updated_at: string;
      workspace: {
        id: number;
        name: string;
        location: string;
      };
      user?: {
        id: number;
        name: string;
        email: string;
      };
    }>;
    recent_workspaces: Workspace[];
  };
  period: {
    start_date: string;
    end_date: string;
  };
}

export interface AnalyticsResponse {
  data: AnalyticsData;
}

export interface AnalyticsBooking {
  id: number;
  user_id: number;
  workspace_id: number;
  start_time: string;
  end_time: string;
  status: string;
  notes?: string;
  total_amount: string;
  created_at: string;
  updated_at: string;
  workspace: {
    id: number;
    name: string;
    location: string;
  };
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface WorkspaceFilters {
  location?: string;
  min_capacity?: number;
  amenities?: string[];
  start_date?: string;
  end_date?: string;
  include_inactive?: boolean;
}
