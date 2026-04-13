import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Booking } from "../types";
import { useCarRental } from "../hooks/useCarRental";
import {
  formatDate,
  formatDateTime,
  formatPrice,
  getStatusColor,
} from "../utils";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const Bookings: React.FC = () => {
  const { bookings, loading, errors, fetchBookings, cancelBooking } =
    useCarRental();
  const [cancelConfirm, setCancelConfirm] = useState<{
    bookingId: string;
    show: boolean;
  }>({ bookingId: "", show: false });

  useEffect(() => {

    window.scrollTo(0, 0);
    fetchBookings();
  }, []);
  const handleCancelBooking = async () => {
    const success = await cancelBooking(cancelConfirm.bookingId);
    if (success) {
      toast.success("Booking cancelled successfully.");
    } else {
      toast.error("Failed to cancel booking.");
    }
    setCancelConfirm({ bookingId: "", show: false });
  };

  if (loading.bookings && bookings.length === 0) {
    return (
      <div className="bg-cruzo-black min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Loading size="lg" text="Loading your bookings..." />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cruzo-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Bookings</h1>
          <p className="text-cruzo-lightgray">
            View and manage your car rentals.
          </p>
        </div>

        {errors.bookings && (
          <ErrorMessage message={errors.bookings} onRetry={fetchBookings} />
        )}

        {!errors.bookings && (
          <>
            {bookings.length > 0 ? (
              <div className="space-y-6">
                {bookings.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={(bookingId) =>
                      setCancelConfirm({ bookingId, show: true })
                    }
                  />
                ))}
              </div>
            ) : !loading.bookings ? (

              <div className="text-center py-20">
                <div className="text-gray-600 mb-4">
                  <svg
                    className="w-16 h-16 mx-auto"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No bookings found
                </h3>
                <p className="text-cruzo-lightgray mb-6">
                  You haven't made any bookings yet.
                </p>
                <Link
                  to="/"
                  className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                >
                  Browse Cars
                </Link>
              </div>
            ) : null}
          </>
        )}

        {cancelConfirm.show && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-cruzo-dark rounded-lg shadow-xl max-w-md w-full p-6 border border-cruzo-gray">
              <h3 className="text-lg font-semibold text-white mb-2">
                Cancel Booking?
              </h3>
              <p className="text-cruzo-lightgray mb-6">
                Are you sure you want to cancel this booking? This action cannot be
                undone.
              </p>
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
                <button
                  onClick={() => setCancelConfirm({ bookingId: "", show: false })}
                  className="w-full sm:w-auto px-4 py-2 border border-cruzo-gray rounded-lg text-gray-300 hover:bg-cruzo-gray"
                >
                  No, Keep It
                </button>
                <button
                  onClick={handleCancelBooking}
                  className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Yes, Cancel Booking
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


interface BookingCardProps {
  booking: Booking;
  onCancel: (bookingId: string) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancel }) => {
  const car = booking.carDetails;

  if (!car) return null;


  const start = new Date(booking.startDate);
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startUtcDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const canCancel = booking.status === "confirmed" && startUtcDay >= todayUtc;
  const end = new Date(booking.endDate);
  const showStatusTag = !(booking.status === "confirmed" && end < now);

  return (
    <div className="bg-cruzo-dark rounded-lg shadow-sm border border-cruzo-gray overflow-hidden">
        <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 truncate">
              {car.title}
            </h3>
            <div className="flex items-center text-cruzo-lightgray mb-2">
              <svg
                className="w-4 h-4 mr-1"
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
              {car.location}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {formatPrice(booking.totalPrice)}
            </div>
            {showStatusTag && (
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                  booking.status
                )}`}
              >
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Pick-up</p>
            <p className="text-sm font-medium text-white">{formatDateTime(booking.startDate)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Return</p>
            <p className="text-sm font-medium text-white">{formatDateTime(booking.endDate)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-cruzo-gray">
          <div className="text-sm text-gray-500">
            Booked on {formatDate(booking.createdAt)}
          </div>
          {canCancel && (
            <button
              onClick={() => onCancel(booking.id)}
              className="text-red-400 hover:text-red-300 text-sm font-medium cursor-pointer"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Bookings;
