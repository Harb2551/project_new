import { useCallback, useState } from 'react';
import type { Car, Booking, BookingFormData, CarFilters, LoadingState, ErrorState } from '../types';
import { carsApi, bookingsApi, handleApiError } from '../services/api';

export const useCarRental = () => {
  
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<LoadingState>({
    cars: false,
    bookings: false,
    createBooking: false,
  });
  const [errors, setErrors] = useState<ErrorState>({
    cars: null,
    wishlist: null,
    bookings: null,
    createBooking: null,
  });

  
  const clearError = useCallback((key: keyof ErrorState) => {
    setErrors(prev => ({ ...prev, [key]: null }));
  }, []);

  
  const fetchCars = useCallback(async (filters?: CarFilters) => {
    setLoading(prev => ({ ...prev, cars: true }));
    clearError('cars');
    
    try {
      const data = await carsApi.getAll(filters);
      setCars(data);
    } catch (error) {
      setErrors(prev => ({ ...prev, cars: handleApiError(error) }));
    } finally {
      setLoading(prev => ({ ...prev, cars: false }));
    }
  }, [clearError]);

  
  const fetchCarById = useCallback(async (id: string): Promise<Car | null> => {
    try {
      return await carsApi.getById(id);
    } catch (error) {
      console.error('Error fetching car:', handleApiError(error));
      return null;
    }
  }, []);

  
  const fetchBookings = useCallback(async () => {
    setLoading(prev => ({ ...prev, bookings: true }));
    clearError('bookings');
    
    try {
      const data = await bookingsApi.getAll();
      setBookings(data);
    } catch (error) {
      setErrors(prev => ({ ...prev, bookings: handleApiError(error) }));
    } finally {
      setLoading(prev => ({ ...prev, bookings: false }));
    }
  }, [clearError]);

  
  const createBooking = useCallback(async (bookingData: BookingFormData): Promise<boolean> => {
    setLoading(prev => ({ ...prev, createBooking: true }));
    clearError('createBooking');
    
    try {
      const newBooking = await bookingsApi.create(bookingData);
      setBookings(prev => [newBooking, ...prev]);
      return true;
    } catch (error) {
      setErrors(prev => ({ ...prev, createBooking: handleApiError(error) }));
      return false;
    } finally {
      setLoading(prev => ({ ...prev, createBooking: false }));
    }
  }, [clearError]);

  
  const cancelBooking = useCallback(async (id: string): Promise<boolean> => {
    try {
      const updatedBooking = await bookingsApi.cancel(id);
      setBookings(prev => 
        prev.map(booking => 
          booking.id === id ? updatedBooking : booking
        )
      );
      return true;
    } catch (error) {
      console.error('Error cancelling booking:', handleApiError(error));
      return false;
    }
  }, []);

  return {
    
    cars,
    bookings,
    loading,
    errors,
    
    
    fetchCars,
    fetchCarById,
    fetchBookings,
    createBooking,
    cancelBooking,
    clearError,
  };
};

