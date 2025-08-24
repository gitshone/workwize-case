import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Workspace, Booking, AnalyticsData, AnalyticsBooking } from '../types';
import { BookingStatus } from '../types/enums';
import { apiService } from '../services/ApiService';
import LoadingSpinner from './common/LoadingSpinner';

const Dashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [recentWorkspaces, setRecentWorkspaces] = useState<Workspace[]>([]);
  const [recentBookings, setRecentBookings] = useState<AnalyticsBooking[]>([]);
  const [dashboardStats, setDashboardStats] = useState<AnalyticsData | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [analyticsResponse] = await Promise.all([
          apiService.getAnalytics(),
        ]);

        setRecentWorkspaces(
          analyticsResponse.data?.recent_activity?.recent_workspaces || []
        );
        setRecentBookings(
          analyticsResponse.data?.recent_activity?.recent_bookings || []
        );
        setDashboardStats(analyticsResponse.data);
      } catch (error) {
        // Handle error silently in production
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      confirmed: 'status-confirmed',
      pending: 'status-pending',
      cancelled: 'status-cancelled',
      completed: 'status-completed',
    };
    return (
      statusClasses[status as keyof typeof statusClasses] || 'status-pending'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-lg text-gray-600">
          Here's what's happening with your workspace bookings today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-primary-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Total Workspaces
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.system_stats?.total_workspaces || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-success-100 rounded-lg flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-success-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Total Bookings
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.user_stats?.total_bookings || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-warning-100 rounded-lg flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-warning-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Pending Bookings
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.user_stats?.pending_bookings || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-secondary-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">
                $
                {Number(dashboardStats?.user_stats?.total_spent || 0).toFixed(
                  2
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <Link
              to="/workspaces"
              className="flex items-center p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors group"
            >
              <div className="h-10 w-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <svg
                  className="h-5 w-5 text-primary-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">
                  Browse Workspaces
                </p>
                <p className="text-sm text-gray-500">
                  Find and explore available workspaces
                </p>
              </div>
            </Link>

            <Link
              to="/bookings/new"
              className="flex items-center p-4 bg-success-50 hover:bg-success-100 rounded-lg transition-colors group"
            >
              <div className="h-10 w-10 bg-success-100 rounded-lg flex items-center justify-center group-hover:bg-success-200 transition-colors">
                <svg
                  className="h-5 w-5 text-success-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">
                  Book a Workspace
                </p>
                <p className="text-sm text-gray-500">
                  Reserve your preferred workspace
                </p>
              </div>
            </Link>

            <Link
              to="/bookings"
              className="flex items-center p-4 bg-warning-50 hover:bg-warning-100 rounded-lg transition-colors group"
            >
              <div className="h-10 w-10 bg-warning-100 rounded-lg flex items-center justify-center group-hover:bg-warning-200 transition-colors">
                <svg
                  className="h-5 w-5 text-warning-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">
                  View My Bookings
                </p>
                <p className="text-sm text-gray-500">
                  Check your booking history and status
                </p>
              </div>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center p-4 bg-danger-50 hover:bg-danger-100 rounded-lg transition-colors group"
              >
                <div className="h-10 w-10 bg-danger-100 rounded-lg flex items-center justify-center group-hover:bg-danger-200 transition-colors">
                  <svg
                    className="h-5 w-5 text-danger-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">
                    Admin Dashboard
                  </p>
                  <p className="text-sm text-gray-500">
                    Manage workspaces and bookings
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Bookings
            </h3>
            <Link
              to="/bookings"
              className="text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors"
            >
              View all →
            </Link>
          </div>
          {recentBookings.length > 0 ? (
            <div className="space-y-4">
              {recentBookings.map(booking => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <svg
                        className="h-4 w-4 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {booking.workspace?.name || 'Unknown Workspace'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(booking.start_time).toLocaleDateString()} -{' '}
                        {new Date(booking.end_time).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`${getStatusBadge(booking.status)}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No recent bookings</p>
            </div>
          )}
        </div>
      </div>

      {/* Available Workspaces */}
      <div className="mt-8">
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Available Workspaces
            </h3>
            <Link
              to="/workspaces"
              className="text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors"
            >
              View all →
            </Link>
          </div>
          {recentWorkspaces.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentWorkspaces.map(workspace => (
                <div
                  key={workspace.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-medium transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {workspace.name}
                    </h4>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        workspace.is_active
                          ? 'bg-success-100 text-success-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {workspace.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{workspace.location}</p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-gray-600">
                      Capacity: {workspace.capacity} people
                    </span>
                    <span className="text-lg font-semibold text-success-600">
                      ${workspace.hourly_rate}/hr
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <Link
                      to={`/workspaces/${workspace.id}`}
                      className="btn-outline flex-1 text-center"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/bookings/new?workspace=${workspace.id}`}
                      className="btn-success flex-1 text-center"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No workspaces available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
