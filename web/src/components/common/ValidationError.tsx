import React from 'react';

interface ValidationErrorProps {
  error?: string | string[];
  className?: string;
}

const ValidationError: React.FC<ValidationErrorProps> = ({
  error,
  className = '',
}) => {
  if (!error) return null;

  // Handle both string and array of strings
  const errorMessages = Array.isArray(error) ? error : [error];

  return (
    <div className={`mt-1 ${className}`}>
      {errorMessages.map((message, index) => (
        <p key={index} className="text-sm text-danger-600">
          {message}
        </p>
      ))}
    </div>
  );
};

export default ValidationError;
