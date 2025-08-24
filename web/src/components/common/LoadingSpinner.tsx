import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center flex flex-col items-center">
        <div className="relative mb-6">
          {/* Main Spinner */}
          <div className="h-16 w-16 border-4 border-primary-200 rounded-full animate-spin">
            <div className="absolute top-0 left-0 h-16 w-16 border-4 border-transparent border-t-primary-600 rounded-full animate-spin"></div>
          </div>

          {/* Inner Spinner */}
          <div
            className="absolute top-2 left-2 h-12 w-12 border-4 border-secondary-200 rounded-full animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          >
            <div
              className="absolute top-0 left-0 h-12 w-12 border-4 border-transparent border-t-secondary-600 rounded-full animate-spin"
              style={{
                animationDirection: 'reverse',
                animationDuration: '1.5s',
              }}
            ></div>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading...</h3>
          <p className="text-sm text-gray-500">
            Please wait while we fetch your data
          </p>
        </div>

        {/* Loading Dots */}
        <div className="flex justify-center space-x-1">
          <div
            className="h-2 w-2 bg-primary-400 rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }}
          ></div>
          <div
            className="h-2 w-2 bg-primary-400 rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }}
          ></div>
          <div
            className="h-2 w-2 bg-primary-400 rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
