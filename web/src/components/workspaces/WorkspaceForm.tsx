import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { CreateWorkspaceData } from '../../types';
import { apiService } from '../../services/ApiService';
import LoadingSpinner from '../common/LoadingSpinner';
import ValidationError from '../common/ValidationError';

const WorkspaceForm: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateWorkspaceData>({
    name: '',
    location: '',
    capacity: '',
    description: '',
    amenities: [],
    hourly_rate: '',
    is_active: true,
    image_url: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [amenityInput, setAmenityInput] = useState('');

  const isEditing = !!id;

  useEffect(() => {
    if (isEditing) {
      fetchWorkspace();
    }
  }, [id]);

  const fetchWorkspace = async () => {
    try {
      setLoading(true);
      const workspaceData = await apiService.getWorkspace(parseInt(id!));
      setFormData({
        name: workspaceData.name,
        location: workspaceData.location,
        capacity: workspaceData.capacity.toString(),
        description: workspaceData.description || '',
        amenities: workspaceData.amenities || [],
        hourly_rate: workspaceData.hourly_rate.toString(),
        is_active: workspaceData.is_active,
        image_url: workspaceData.image_url || '',
      });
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
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';

    // Simple number validation
    const capacity = parseFloat(formData.capacity as string);
    const hourlyRate = parseFloat(formData.hourly_rate as string);

    if (isNaN(capacity) || capacity < 1) {
      newErrors.capacity = 'Capacity must be a number at least 1';
    }
    if (isNaN(hourlyRate) || hourlyRate <= 0) {
      newErrors.hourly_rate = 'Hourly rate must be a number greater than 0';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      // Prepare data for submission with proper number values
      const submissionData = {
        ...formData,
        capacity: capacity,
        hourly_rate: hourlyRate,
      };

      if (isEditing) {
        await apiService.updateWorkspace(parseInt(id!), submissionData);
        showSuccess('Workspace updated successfully!');
      } else {
        await apiService.createWorkspace(submissionData);
        showSuccess('Workspace created successfully!');
      }

      navigate('/workspaces');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || 'Failed to save workspace';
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

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked,
    }));
  };

  const addAmenity = () => {
    if (
      amenityInput.trim() &&
      !formData.amenities.includes(amenityInput.trim())
    ) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenityInput.trim()],
      }));
      setAmenityInput('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity),
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addAmenity();
    }
  };

  if (loading && isEditing) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditing ? 'Edit Workspace' : 'Add New Workspace'}
        </h1>
        <p className="text-lg text-gray-600">
          {isEditing
            ? 'Update workspace information'
            : 'Create a new workspace for booking'}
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

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="label">
                Workspace Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="input"
                placeholder="Enter workspace name"
                value={formData.name}
                onChange={handleInputChange}
              />
              <ValidationError error={errors.name} />
            </div>

            <div>
              <label htmlFor="location" className="label">
                Location *
              </label>
              <input
                type="text"
                id="location"
                name="location"
                className="input"
                placeholder="Enter location"
                value={formData.location}
                onChange={handleInputChange}
              />
              <ValidationError error={errors.location} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="capacity" className="label">
                Capacity (People) *
              </label>
              <input
                type="text"
                id="capacity"
                name="capacity"
                className="input"
                placeholder="Enter capacity (e.g., 8)"
                value={formData.capacity}
                onChange={handleInputChange}
              />
              <ValidationError error={errors.capacity} />
            </div>

            <div>
              <label htmlFor="hourly_rate" className="label">
                Hourly Rate ($) *
              </label>
              <input
                type="text"
                id="hourly_rate"
                name="hourly_rate"
                className="input"
                placeholder="Enter hourly rate (e.g., 45.00)"
                value={formData.hourly_rate}
                onChange={handleInputChange}
              />
              <ValidationError error={errors.hourly_rate} />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="input"
              placeholder="Describe the workspace, features, and atmosphere..."
              value={formData.description}
              onChange={handleInputChange}
            />
            <ValidationError error={errors.description} />
          </div>

          {/* Image URL */}
          <div>
            <label htmlFor="image_url" className="label">
              Image URL
            </label>
            <input
              type="url"
              id="image_url"
              name="image_url"
              className="input"
              placeholder="https://example.com/image.jpg"
              value={formData.image_url}
              onChange={handleInputChange}
            />
            <ValidationError error={errors.image_url} />
          </div>

          {/* Amenities */}
          <div>
            <label className="label">Amenities</label>
            <div className="flex space-x-2 mb-3">
              <input
                type="text"
                className="input flex-1"
                placeholder="Add an amenity (e.g., WiFi, Coffee, Whiteboard)"
                value={amenityInput}
                onChange={e => setAmenityInput(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button
                type="button"
                onClick={addAmenity}
                className="btn-secondary"
              >
                Add
              </button>
            </div>

            {formData.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.amenities.map((amenity, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                  >
                    {amenity}
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="ml-2 text-primary-600 hover:text-primary-800"
                    >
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
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
            <ValidationError error={errors.amenities} />
          </div>

          {/* Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              checked={formData.is_active}
              onChange={handleCheckboxChange}
            />
            <label
              htmlFor="is_active"
              className="ml-2 block text-sm text-gray-900"
            >
              Active (Available for booking)
            </label>
          </div>
          <ValidationError error={errors.is_active} />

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
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.373 0 0118 0z"
                    ></path>
                  </svg>
                  {isEditing ? 'Updating...' : 'Creating...'}
                </div>
              ) : isEditing ? (
                'Update Workspace'
              ) : (
                'Create Workspace'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkspaceForm;
