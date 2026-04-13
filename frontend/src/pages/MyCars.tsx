import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { carsApi, handleApiError } from "../services/api";
import type { Car } from "../types";
import Loading from "../components/Loading";
import { getImageUrl, fallbackImageUrl, formatPrice } from "../utils";
import InlineAlert from "../components/InlineAlert";

const MyCars: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchMyCars = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await carsApi.getMyCars();
      setCars(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    fetchMyCars();
  }, [user, navigate, fetchMyCars]);

  useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const handleDelete = async (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    if (car && car.ownerId !== user?.id) {
      toast.error("You do not have permission.");
      setDeleteConfirm(null);
      return;
    }
    try {
      await carsApi.remove(carId);
      setCars((prev) => prev.filter((c) => c.id !== carId));
      setDeleteConfirm(null);
      toast.success("Car removed successfully.");
    } catch (err) {
      toast.error(handleApiError(err));
    }
  };

  const handleToggleAvailability = async (car: Car) => {
    if (car.ownerId !== user?.id) {
      toast.error("You do not have permission.");
      return;
    }
    const newAvailable = !car.available;
    setCars((prev) => prev.map((c) => (c.id === car.id ? { ...c, available: newAvailable } : c)));
    try {
      await carsApi.update(car.id, { available: newAvailable });
      toast.success(`Car marked as ${newAvailable ? "available" : "unavailable"}.`);
    } catch (err) {
      setCars((prev) => prev.map((c) => (c.id === car.id ? { ...c, available: car.available } : c)));
      toast.error(handleApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="bg-cruzo-black min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading your cars..." />
      </div>
    );
  }

  return (
    <div className="bg-cruzo-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">My Hosted Cars</h1>
            <p className="text-cruzo-lightgray">Manage the cars you're hosting for rent.</p>
          </div>
          {cars.length > 0 && (
            <Link
              to="/host-car"
              className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium shrink-0"
            >
              Host a Car
            </Link>
          )}
        </div>

        {error && <InlineAlert message={error} className="mb-6" />}

        {cars.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-600 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">You haven't hosted any cars yet</h3>
            <p className="text-cruzo-lightgray mb-6">Host your first car and start earning.</p>
            <Link
              to="/host-car"
              className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Host a Car
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {cars.map((car) => (
              <CarRow
                key={car.id}
                car={car}
                onEdit={() => {
                  if (car.ownerId !== user?.id) {
                    toast.error("You do not have permission.");
                    return;
                  }
                  navigate(`/edit-car/${car.id}`);
                }}
                onDelete={() => setDeleteConfirm(car.id)}
                onToggle={() => handleToggleAvailability(car)}
              />
            ))}
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-cruzo-dark rounded-lg shadow-xl max-w-md w-full p-6 border border-cruzo-gray">
            <h3 className="text-lg font-semibold text-white mb-2">Remove Car?</h3>
            <p className="text-cruzo-lightgray mb-6">
              This will permanently remove this listing. This cannot be undone.
            </p>
            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="w-full sm:w-auto px-4 py-2 border border-cruzo-gray rounded-lg text-gray-300 hover:bg-cruzo-gray"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};


interface CarRowProps {
  car: Car;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}

const CarRow: React.FC<CarRowProps> = ({ car, onEdit, onDelete, onToggle }) => {
  const displayTitle =
    car.make && car.model ? `${car.make} ${car.model}` : car.title.replace(/\s\d{4}$/, "");

  return (
    <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-5 flex flex-col sm:flex-row sm:items-center gap-4">
    <div className="w-full sm:w-24 h-20 sm:h-16 rounded-lg overflow-hidden bg-cruzo-black shrink-0">
      {car.images?.[0] ? (
        <img
          src={getImageUrl(car.images[0])}
          alt={displayTitle}
          className="w-full h-full object-cover"
          onError={(e) => {
            if (e.currentTarget.src === fallbackImageUrl) return;
            e.currentTarget.src = fallbackImageUrl;
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-600">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}
    </div>

    <div className="flex-1 min-w-0">
      <div className="mb-1">
        <h3 className="text-white font-semibold truncate">{displayTitle}</h3>
      </div>
      <div className="flex flex-wrap gap-3 text-sm text-cruzo-lightgray">
        <span>{car.location}</span>
        <span>{formatPrice(car.pricePerDay)}/day</span>
        {car.features?.seats && <span>{car.features.seats} seats</span>}
        {car.features?.transmission && <span>{car.features.transmission}</span>}
      </div>
    </div>

    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={onToggle}
        title={car.available ? "Mark unavailable" : "Mark available"}
        className={`relative w-10 h-5 rounded-full transition-colors ${
          car.available ? "bg-purple-600" : "bg-cruzo-gray"
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            car.available ? "translate-x-5" : ""
          }`}
        />
      </button>
      <span
        className={`text-xs font-medium px-2 py-1 rounded-full ${
          car.available
            ? "text-green-300 bg-green-900/30 border border-green-800/60"
            : "text-gray-400 bg-cruzo-gray/50 border border-cruzo-gray"
        }`}
      >
        {car.available ? "Available" : "Unavailable"}
      </span>
      <div className="w-px h-5 bg-cruzo-gray mx-1" />
      <button
        onClick={onEdit}
        aria-label="Edit car"
        title="Edit car"
        className="p-2 rounded-md border border-cruzo-gray text-gray-300 hover:bg-cruzo-gray hover:text-white transition-colors"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={onDelete}
        aria-label="Remove car"
        title="Remove car"
        className="p-2 rounded-md border border-red-900/70 text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
  );
};

export default MyCars;
