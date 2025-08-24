import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import BookingList from './BookingList';
import AdminBookings from '../admin/AdminBookings';

const BookingsPage: React.FC = () => {
  const { isAdmin } = useAuth();

  // If user is admin, show AdminBookings component
  // If user is regular employee, show BookingList component
  return isAdmin ? <AdminBookings /> : <BookingList />;
};

export default BookingsPage;
