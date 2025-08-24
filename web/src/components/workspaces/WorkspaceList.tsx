import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Workspace, WorkspaceFilters } from '../../types';
import { apiService } from '../../services/ApiService';
import LoadingSpinner from '../common/LoadingSpinner';
import Pagination from '../common/Pagination';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const WorkspaceList: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 15,
  });
  const [filters, setFilters] = useState<
    WorkspaceFilters & { page?: number; per_page?: number }
  >({
    location: '',
    min_capacity: undefined,
    start_date: '',
    end_date: '',
    include_inactive: false,
    page: 1,
    per_page: 15,
  });
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const fetchWorkspaces = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getWorkspaces(filters);
      setWorkspaces(response.data);
      setPagination({
        currentPage: response.meta.current_page,
        lastPage: response.meta.last_page,
        total: response.meta.total,
        perPage: response.meta.per_page,
      });
    } catch (error) {
      // Handle error silently in production
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Simple debounced effect for all filter changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchWorkspaces();
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [filters, fetchWorkspaces]);

  const handleFilterChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFilters(prev => ({
        ...prev,
        [name]:
          name === 'min_capacity'
            ? value
              ? parseInt(value)
              : undefined
            : value,
        page: 1,
      }));
    },
    []
  );

  const handleCheckboxChange = useCallback((name: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [name]: checked,
      page: 1,
    }));
  }, []);

  const handleDateChange = useCallback(
    (date: Date | null, field: 'start_date' | 'end_date') => {
      if (field === 'start_date') {
        setStartDate(date);
        setFilters(prev => ({
          ...prev,
          start_date: date ? date.toISOString() : '',
          page: 1,
        }));
      } else {
        setEndDate(date);
        setFilters(prev => ({
          ...prev,
          end_date: date ? date.toISOString() : '',
          page: 1,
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
      location: '',
      min_capacity: undefined,
      start_date: '',
      end_date: '',
      include_inactive: false,
      page: 1,
      per_page: 15,
    });
    setStartDate(null);
    setEndDate(null);
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? 'status-confirmed' : 'status-cancelled';
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Workspaces</h1>
          {isAdmin && (
            <Link to="/workspaces/new" className="btn-primary">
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
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Add Workspace
            </Link>
          )}
        </div>
        <p className="text-lg text-gray-600">
          Discover and book the perfect workspace for your needs
        </p>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Search & Filters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="location" className="label">
              Location
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                id="location"
                name="location"
                placeholder="Enter location"
                className="input pl-10"
                value={filters.location}
                onChange={handleFilterChange}
              />
            </div>
          </div>

          <div>
            <label htmlFor="min_capacity" className="label">
              Min Capacity
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <input
                type="number"
                id="min_capacity"
                name="min_capacity"
                placeholder="Min people"
                className="input pl-10"
                value={filters.min_capacity || ''}
                onChange={handleFilterChange}
              />
            </div>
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

          {/* Admin Only: Include Inactive Workspaces */}
          {isAdmin && (
            <div className="flex items-center">
              <input
                id="include_inactive"
                name="include_inactive"
                type="checkbox"
                checked={filters.include_inactive}
                onChange={e =>
                  handleCheckboxChange('include_inactive', e.target.checked)
                }
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label
                htmlFor="include_inactive"
                className="ml-2 block text-sm text-gray-900"
              >
                Include Inactive Workspaces
              </label>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-4">
          <button onClick={clearFilters} className="btn-outline mr-3">
            Clear Filters
          </button>
          <button onClick={fetchWorkspaces} className="btn-primary">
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

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          Found{' '}
          <span className="text-gray-900 font-semibold">
            {pagination.total}
          </span>{' '}
          workspace{pagination.total !== 1 ? 's' : ''}
          {filters.include_inactive && (
            <span className="text-warning-600 font-medium">
              {' '}
              (including inactive)
            </span>
          )}
        </p>
      </div>

      {/* Workspaces Grid */}
      {workspaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaces.map(workspace => (
            <div
              key={workspace.id}
              className="card hover:shadow-medium transition-all duration-200 group"
            >
              {/* Workspace Image */}
              {workspace.image_url ? (
                <div className="h-48 rounded-t-lg overflow-hidden">
                  <img
                    src={workspace.image_url}
                    alt={workspace.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    onError={e => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden h-48 bg-gradient-to-br from-primary-100 to-secondary-100 items-center justify-center">
                    <svg
                      className="h-16 w-16 text-primary-400"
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
              ) : (
                <div className="h-48 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-t-lg flex items-center justify-center">
                  <svg
                    className="h-16 w-16 text-primary-400 group-hover:text-primary-500 transition-colors"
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
              )}

              {/* Workspace Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {workspace.name}
                  </h3>
                  <span
                    className={`${getStatusBadge(workspace.is_active)} text-sm`}
                  >
                    {workspace.is_active ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-gray-600">
                    <svg
                      className="h-4 w-4 mr-2 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span className="text-sm">{workspace.location}</span>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <svg
                      className="h-4 w-4 mr-2 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                    <span className="text-sm">
                      Capacity: {workspace.capacity} people
                    </span>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <svg
                      className="h-4 w-4 mr-2 text-gray-400"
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
                    <span className="text-sm font-semibold text-success-600">
                      ${workspace.hourly_rate}/hour
                    </span>
                  </div>
                </div>

                {workspace.description && (
                  <p className="text-gray-600 text-sm mb-6 line-clamp-2">
                    {workspace.description}
                  </p>
                )}

                {/* Amenities */}
                {workspace.amenities && workspace.amenities.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Amenities
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {workspace.amenities.slice(0, 3).map((amenity, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                        >
                          {amenity}
                        </span>
                      ))}
                      {workspace.amenities.length > 3 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          +{workspace.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <Link
                    to={`/workspaces/${workspace.id}`}
                    className="btn-outline flex-1 text-center"
                  >
                    View Details
                  </Link>
                  <Link
                    to={`/bookings/new?workspace=${workspace.id}`}
                    className="btn-primary flex-1 text-center"
                  >
                    Book Now
                  </Link>
                </div>

                {/* Admin Edit Button */}
                {isAdmin && (
                  <div className="mt-3">
                    <Link
                      to={`/workspaces/${workspace.id}/edit`}
                      className="btn-warning w-full text-center text-sm py-2"
                    >
                      <svg
                        className="h-4 w-4 mr-2 inline"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit Workspace
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.total > 0 && (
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No workspaces found
          </h3>
          <p className="text-gray-500 mb-6">
            Try adjusting your filters or check back later for new workspaces.
          </p>
          <button onClick={clearFilters} className="btn-primary">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default WorkspaceList;
