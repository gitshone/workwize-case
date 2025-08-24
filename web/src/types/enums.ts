export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum WorkspaceStatus {
  INACTIVE = 'inactive',
  ACTIVE = 'active',
}

export enum UserRole {
  EMPLOYEE = 'employee',
  ADMIN = 'admin',
}

export const BookingStatusLabels: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'Pending',
  [BookingStatus.CONFIRMED]: 'Confirmed',
  [BookingStatus.CANCELLED]: 'Cancelled',
  [BookingStatus.COMPLETED]: 'Completed',
};

export const WorkspaceStatusLabels: Record<WorkspaceStatus, string> = {
  [WorkspaceStatus.ACTIVE]: 'Active',
  [WorkspaceStatus.INACTIVE]: 'Inactive',
};

export const UserRoleLabels: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: 'Employee',
  [UserRole.ADMIN]: 'Admin',
};

export const BookingStatusColors: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'bg-warning-100 text-warning-800',
  [BookingStatus.CONFIRMED]: 'bg-success-100 text-success-800',
  [BookingStatus.CANCELLED]: 'bg-danger-100 text-danger-800',
  [BookingStatus.COMPLETED]: 'bg-secondary-100 text-secondary-800',
};

export const WorkspaceStatusColors: Record<WorkspaceStatus, string> = {
  [WorkspaceStatus.ACTIVE]: 'bg-success-100 text-success-800',
  [WorkspaceStatus.INACTIVE]: 'bg-gray-100 text-gray-800',
};
