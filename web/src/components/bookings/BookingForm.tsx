import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Workspace, CreateBookingData } from '../../types';
import { apiService } from '../../services/ApiService';
import LoadingSpinner from '../common/LoadingSpinner';
import ValidationError from '../common/ValidationError';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const BookingForm: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const workspaceId = searchParams.get('workspace');

  const [loading, setLoading] = useState(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [formData, setFormData] = useState<CreateBookingData>({
    workspace_id: workspaceId ? parseInt(workspaceId) : 0,
    start_time: '',
    end_time: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const isEditing = !!id;

  useEffect(() => {
    fetchWorkspaces(); // Always fetch workspaces for dropdown
    if (workspaceId) {
      fetchWorkspace();
    }
    if (isEditing) {
      fetchBooking();
    }
  }, [workspaceId, id]);

  const fetchWorkspaces = async () => {
    try {
      const response = await apiService.getWorkspaces();
      setWorkspaces(response.data);
    } catch (error) {
      // Handle error silently in production
    }
  };

  const fetchWorkspace = async () => {
    try {
      const workspaceData = await apiService.getWorkspace(
        parseInt(workspaceId!)
      );
      setWorkspace(workspaceData);
      setFormData(prev => ({ ...prev, workspace_id: workspaceData.id }));
    } catch (error) {
      // Handle error silently in production
    }
  };

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const bookingData = await apiService.getBooking(parseInt(id!));
      setFormData({
        workspace_id: bookingData.workspace_id,
        start_time: bookingData.start_time,
        end_time: bookingData.end_time,
        notes: bookingData.notes || '',
      });
      setStartDate(new Date(bookingData.start_time));
      setEndDate(new Date(bookingData.end_time));
    } catch (error) {
      // Handle error silently in production
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.workspace_id)
      newErrors.workspace_id = 'Workspace is required';
    if (!startDate) newErrors.start_time = 'Start date is required';
    if (!endDate) newErrors.end_time = 'End date is required';
    if (startDate && endDate && startDate >= endDate) {
      newErrors.end_time = 'End date must be after start date';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const bookingData = {
        ...formData,
        start_time: startDate!.toISOString(),
        end_time: endDate!.toISOString(),
      };

      if (isEditing) {
        await apiService.updateBooking(parseInt(id!), bookingData);
        showSuccess('Booking updated successfully!');
      } else {
        await apiService.createBooking(bookingData);
        showSuccess('Booking created successfully!');
      }

      navigate('/bookings');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || 'Failed to save booking';
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
        showError('Please fix the validation errors below.');
      } else {
        setErrors({ general: errorMessage });
        showError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleWorkspaceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const workspaceId = parseInt(e.target.value);
    setFormData(prev => ({ ...prev, workspace_id: workspaceId }));
  };

  if (loading && !workspace) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditing ? 'Edit Booking' : 'Book Workspace'}
        </h1>
        <p className="text-lg text-gray-600">
          {isEditing
            ? 'Update your booking details'
            : 'Reserve your preferred workspace'}
        </p>
      </div>

      {/* Form */}
      <div className="card p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Error Messages */}
          {errors.general && (
            <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-md">
              {errors.general}
            </div>
          )}

          {/* Workspace Selection */}
          <div>
            <label htmlFor="workspace_id" className="label">
              Workspace
            </label>
            <select
              id="workspace_id"
              name="workspace_id"
              className="input"
              value={formData.workspace_id || ''}
              onChange={handleWorkspaceChange}
              disabled={!!workspaceId}
            >
              <option value="">Select a workspace</option>
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} - {ws.location}
                </option>
              ))}
            </select>
            <ValidationError error={errors.workspace_id} />
          </div>

          {/* Date and Time Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="start_time" className="label">
                Start Date & Time
              </label>
              <DatePicker
                selected={startDate}
                onChange={(date: Date | null) => setStartDate(date)}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                className="input w-full"
                placeholderText="Select start date and time"
                minDate={new Date()}
                minTime={new Date()}
                maxTime={new Date(0, 0, 0, 23, 59)}
              />
              <ValidationError error={errors.start_time} />
            </div>

            <div>
              <label htmlFor="end_time" className="label">
                End Date & Time
              </label>
              <DatePicker
                selected={endDate}
                onChange={(date: Date | null) => setEndDate(date)}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                className="input w-full"
                placeholderText="Select end date and time"
                minDate={startDate || new Date()}
                minTime={startDate || new Date()}
                maxTime={new Date(0, 0, 0, 23, 59)}
              />
              <ValidationError error={errors.end_time} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="label">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={4}
              className="input"
              placeholder="Any special requirements or notes..."
              value={formData.notes}
              onChange={e =>
                setFormData(prev => ({ ...prev, notes: e.target.value }))
              }
            />
            <ValidationError error={errors.notes} />
          </div>

          {/* Booking Summary */}
          {workspace && startDate && endDate && (
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Booking Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Workspace</p>
                  <p className="font-medium text-gray-900">{workspace.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium text-gray-900">
                    {workspace.location}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Duration</p>
                  <p className="font-medium text-gray-900">
                    {Math.ceil(
                      (endDate.getTime() - startDate.getTime()) /
                        (1000 * 60 * 60)
                    )}{' '}
                    hours
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Cost</p>
                  <p className="font-medium text-success-600">
                    $
                    {(
                      Math.ceil(
                        (endDate.getTime() - startDate.getTime()) /
                          (1000 * 60 * 60)
                      ) * workspace.hourly_rate
                    ).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? (
                <div className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5"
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
                  {isEditing ? 'Updating...' : 'Creating...'}
                </div>
              ) : isEditing ? (
                'Update Booking'
              ) : (
                'Create Booking'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
