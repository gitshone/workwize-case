import React, { useState, useEffect } from 'react';
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Workspace, Booking } from '../../types';
import { apiService } from '../../services/ApiService';
import LoadingSpinner from '../common/LoadingSpinner';
import Pagination from '../common/Pagination';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const WorkspaceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchWorkspace();
    }
  }, [id]);

  const fetchWorkspace = async () => {
    try {
      setLoading(true);
      const workspaceData = await apiService.getWorkspace(parseInt(id!));
      setWorkspace(workspaceData);
    } catch (error: any) {
      setError(
        error.response?.data?.message || 'Failed to fetch workspace details'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !workspace) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-12 text-center">
          <div className="h-16 w-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="h-8 w-8 text-danger-400"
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
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Error Loading Workspace
          </h3>
          <p className="text-gray-500 mb-6">{error || 'Workspace not found'}</p>
          <div className="flex justify-center space-x-3">
            <button onClick={() => navigate(-1)} className="btn-outline">
              Go Back
            </button>
            <Link to="/workspaces" className="btn-primary">
              Browse Workspaces
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? 'status-confirmed' : 'status-cancelled';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex mb-8" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <Link
              to="/workspaces"
              className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
            >
              <svg
                className="w-4 h-4 mr-2"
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
              Workspaces
            </Link>
          </li>
          <li>
            <div className="flex items-center">
              <svg
                className="w-6 h-6 text-gray-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                {workspace.name}
              </span>
            </div>
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Workspace Header */}
          <div className="card p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {workspace.name}
                </h1>
                <div className="flex items-center space-x-4 text-gray-600">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 mr-2 text-gray-400"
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
                    <span>{workspace.location}</span>
                  </div>
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 mr-2 text-gray-400"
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
                    <span>Capacity: {workspace.capacity} people</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span
                  className={`${getStatusBadge(workspace.is_active)} text-sm`}
                >
                  {workspace.is_active ? 'Available' : 'Unavailable'}
                </span>

                {/* Admin Edit Button */}
                {isAdmin && (
                  <Link
                    to={`/workspaces/${workspace.id}/edit`}
                    className="btn-warning text-sm px-4 py-2"
                  >
                    <svg
                      className="h-4 w-4 mr-2"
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
                    Edit
                  </Link>
                )}
              </div>
            </div>

            {workspace.description && (
              <p className="text-gray-600 text-lg leading-relaxed">
                {workspace.description}
              </p>
            )}
          </div>

          {/* Workspace Image */}
          {workspace.image_url ? (
            <div className="card p-0 mb-6 overflow-hidden">
              <img
                src={workspace.image_url}
                alt={workspace.name}
                className="w-full h-80 object-cover"
                onError={e => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden h-80 bg-gradient-to-br from-primary-100 via-white to-secondary-100 items-center justify-center">
                <div className="text-center">
                  <svg
                    className="h-24 w-24 text-primary-400 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <p className="text-gray-500">Workspace Image</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-0 mb-6 overflow-hidden">
              <div className="h-80 bg-gradient-to-br from-primary-100 via-white to-secondary-100 flex items-center justify-center">
                <div className="text-center">
                  <svg
                    className="h-24 w-24 text-primary-400 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <p className="text-gray-500">No Image Available</p>
                </div>
              </div>
            </div>
          )}

          {/* Amenities */}
          {workspace.amenities && workspace.amenities.length > 0 && (
            <div className="card p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Amenities
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {workspace.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="h-8 w-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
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
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {amenity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Bookings */}
          {workspace.bookings && workspace.bookings.length > 0 && (
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Recent Activity
              </h3>
              <div className="space-y-3">
                {workspace.bookings.slice(0, 5).map(booking => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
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
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {booking.user?.name || 'Unknown User'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(booking.start_time).toLocaleDateString()} -{' '}
                          {new Date(booking.end_time).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        booking.status === 'confirmed'
                          ? 'bg-success-100 text-success-800'
                          : booking.status === 'pending'
                            ? 'bg-warning-100 text-warning-800'
                            : booking.status === 'cancelled'
                              ? 'bg-danger-100 text-danger-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Booking Card */}
          <div className="card p-6 mb-6 sticky top-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Book This Workspace
            </h3>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Hourly Rate</span>
                <span className="text-2xl font-bold text-success-600">
                  ${workspace.hourly_rate}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className={`${getStatusBadge(workspace.is_active)}`}>
                  {workspace.is_active ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Capacity</span>
                <span className="font-medium text-gray-900">
                  {workspace.capacity} people
                </span>
              </div>
            </div>

            {workspace.is_active ? (
              <Link
                to={`/bookings/new?workspace=${workspace.id}`}
                className="btn-primary w-full text-center py-3"
              >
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Book Now
              </Link>
            ) : (
              <button
                disabled
                className="btn-outline w-full text-center py-3 cursor-not-allowed opacity-50"
              >
                Currently Unavailable
              </button>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link
                to="/workspaces"
                className="flex items-center p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <div className="h-8 w-8 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors mr-3">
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  Browse Other Workspaces
                </span>
              </Link>

              <Link
                to="/bookings"
                className="flex items-center p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <div className="h-8 w-8 bg-success-100 rounded-lg flex items-center justify-center group-hover:bg-success-200 transition-colors mr-3">
                  <svg
                    className="h-4 w-4 text-success-600"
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
                <span className="text-sm font-medium text-gray-900">
                  View My Bookings
                </span>
              </Link>

              {/* Admin Edit Button */}
              {isAdmin && (
                <Link
                  to={`/workspaces/${workspace.id}/edit`}
                  className="flex items-center p-3 bg-warning-50 hover:bg-warning-100 rounded-lg transition-colors group"
                >
                  <div className="h-8 w-8 bg-warning-100 rounded-lg flex items-center justify-center group-hover:bg-warning-200 transition-colors mr-3">
                    <svg
                      className="h-4 w-4 text-warning-600"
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
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    Edit Workspace
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceDetail;
