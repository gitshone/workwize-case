import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Booking } from '../../types';
import { apiService } from '../../services/ApiService';
import LoadingSpinner from '../common/LoadingSpinner';
import Pagination from '../common/Pagination';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 15,
  });
  const [filters, setFilters] = useState({
    status: '',
    start_date: '',
    end_date: '',
    workspace_id: undefined as number | undefined,
    page: 1,
    per_page: 15,
  });
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getBookings(filters);
      setBookings(response.data);
      setPagination({
        currentPage: response.meta.current_page,
        lastPage: response.meta.last_page,
        total: response.meta.total,
        perPage: response.meta.per_page,
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Simple debounced effect for all filter changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchBookings();
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [filters, fetchBookings]);

  const handleFilterChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFilters(prev => ({
        ...prev,
        [name]: value,
        page: 1, // Reset to first page when filters change
      }));
    },
    []
  );

  const handleDateChange = useCallback(
    (date: Date | null, field: 'start_date' | 'end_date') => {
      if (field === 'start_date') {
        setStartDate(date);
        setFilters(prev => ({
          ...prev,
          start_date: date ? date.toISOString() : '',
          page: 1, // Reset to first page when filters change
        }));
      } else {
        setEndDate(date);
        setFilters(prev => ({
          ...prev,
          end_date: date ? date.toISOString() : '',
          page: 1, // Reset to first page when filters change
        }));
      }
    },
    []
  );

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      start_date: '',
      end_date: '',
      workspace_id: undefined,
      page: 1,
      per_page: 15,
    });
    setStartDate(null);
    setEndDate(null);
  };

  const handleAcceptBooking = async (bookingId: number) => {
    try {
      setActionLoading(bookingId);
      await apiService.acceptBooking(bookingId);
      fetchBookings(); // Refresh the list
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to accept booking');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeclineBooking = async (bookingId: number) => {
    try {
      setActionLoading(bookingId);
      await apiService.declineBooking(bookingId);
      fetchBookings(); // Refresh the list
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to decline booking');
    } finally {
      setActionLoading(null);
    }
  };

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'pending':
        return (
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'cancelled':
        return (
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        );
      case 'completed':
        return (
          <svg
            className="h-5 w-5 text-secondary-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Admin Bookings</h1>
          <Link to="/admin" className="btn-outline">
            <svg
              className="h-5 w-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Admin
          </Link>
        </div>
        <p className="text-lg text-gray-600">
          Manage and monitor all workspace bookings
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
                {pagination.total}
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Confirmed</p>
              <p className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'confirmed').length}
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
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'pending').length}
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
              <p className="text-sm font-medium text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                $
                {Number(
                  bookings
                    .filter(b => b.status === 'completed')
                    .reduce(
                      (sum, b) => sum + parseFloat(b.total_amount.toString()),
                      0
                    )
                ).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Search & Filters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="status" className="label">
              Status
            </label>
            <select
              id="status"
              name="status"
              className="input"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label htmlFor="workspace_id" className="label">
              Workspace ID
            </label>
            <input
              type="number"
              id="workspace_id"
              name="workspace_id"
              placeholder="Workspace ID"
              className="input"
              value={filters.workspace_id || ''}
              onChange={e => {
                const value = e.target.value;
                setFilters(prev => ({
                  ...prev,
                  workspace_id: value ? parseInt(value) : undefined,
                }));
              }}
            />
          </div>

          <div>
            <label htmlFor="start_date" className="label">
              Start Date
            </label>
            <DatePicker
              selected={startDate}
              onChange={(date: Date | null) =>
                handleDateChange(date, 'start_date')
              }
              showTimeSelect
              dateFormat="MMMM d, yyyy h:mm aa"
              className="input w-full"
              placeholderText="Select start date"
              minDate={new Date()}
            />
          </div>

          <div>
            <label htmlFor="end_date" className="label">
              End Date
            </label>
            <DatePicker
              selected={endDate}
              onChange={(date: Date | null) =>
                handleDateChange(date, 'end_date')
              }
              showTimeSelect
              dateFormat="MMMM d, yyyy h:mm aa"
              className="input w-full"
              placeholderText="Select end date"
              minDate={startDate || new Date()}
            />
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <button onClick={clearFilters} className="btn-outline mr-3">
            Clear Filters
          </button>
          <button onClick={fetchBookings} className="btn-primary">
            <svg
              className="h-5 w-5 mr-2"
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
            Search
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="card p-6 mb-6 bg-danger-50 border border-danger-200">
          <div className="flex">
            <svg
              className="h-5 w-5 text-danger-400 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-danger-700">{error}</p>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          Found{' '}
          <span className="font-semibold text-gray-900">
            {pagination.total}
          </span>{' '}
          booking{pagination.total !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Bookings List */}
      {bookings.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {bookings.map(booking => (
            <div key={booking.id} className="booking-card p-6">
              {/* Header with Workspace Name and Status */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="workspace-name">
                    {booking.workspace?.name || 'Unknown Workspace'}
                  </h3>
                  <div className="flex items-center space-x-3 mb-2">
                    <span
                      className={`${getStatusBadge(booking.status)} flex items-center`}
                    >
                      {getStatusIcon(booking.status)}
                      <span className="ml-1 capitalize">{booking.status}</span>
                    </span>
                    <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                      ID: #{booking.id}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {booking.user?.name || 'Unknown User'} •{' '}
                    {booking.user?.email || 'No email'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="price-display">
                    ${Number(booking.total_amount).toFixed(2)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Total Amount</p>
                </div>
              </div>

              {/* Booking Details */}
              <div className="space-y-3 mb-6">
                <div className="detail-item">
                  <svg
                    className="h-4 w-4"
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
                  <div>
                    <span className="font-medium">Start:</span>{' '}
                    {new Date(booking.start_time).toLocaleDateString()} at{' '}
                    {new Date(booking.start_time).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>

                <div className="detail-item">
                  <svg
                    className="h-4 w-4"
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
                  <div>
                    <span className="font-medium">End:</span>{' '}
                    {new Date(booking.end_time).toLocaleDateString()} at{' '}
                    {new Date(booking.end_time).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>

                <div className="detail-item">
                  <svg
                    className="h-4 w-4"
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
                  <div>
                    <span className="font-medium">Duration:</span>{' '}
                    {booking.duration_hours} hours
                  </div>
                </div>

                {booking.notes && (
                  <div className="detail-item">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <div>
                      <span className="font-medium">Notes:</span> "
                      {booking.notes}"
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {booking.status === 'pending' && (
                <div className="flex space-x-2 mb-4">
                  <button
                    onClick={() => handleAcceptBooking(booking.id)}
                    disabled={actionLoading === booking.id}
                    className="btn-success text-sm px-4 py-2 flex-1"
                  >
                    {actionLoading === booking.id ? (
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin -ml-1 mr-2 h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Accepting...
                      </div>
                    ) : (
                      'Accept Booking'
                    )}
                  </button>
                  <button
                    onClick={() => handleDeclineBooking(booking.id)}
                    disabled={actionLoading === booking.id}
                    className="btn-danger text-sm px-4 py-2 flex-1"
                  >
                    {actionLoading === booking.id ? (
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin -ml-1 mr-2 h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Declining...
                      </div>
                    ) : (
                      'Decline Booking'
                    )}
                  </button>
                </div>
              )}

              {/* Footer Info */}
              <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200">
                <span>
                  Created: {new Date(booking.created_at).toLocaleDateString()}
                </span>
                <span>
                  Updated: {new Date(booking.updated_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="h-8 w-8 text-gray-400"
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
          <p className="text-sm text-gray-500">No bookings found</p>
        </div>
      )}

      {/* Pagination */}
      {pagination.lastPage > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.currentPage}
            lastPage={pagination.lastPage}
            total={pagination.total}
            perPage={pagination.perPage}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
