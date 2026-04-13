import { useState } from "react";
import type { Car } from "../types";
import { getImageUrl, fallbackImageUrl } from "../utils";
import { Star, Heart } from "lucide-react";
import { useWishlist } from "../contexts/WishlistContext";
import { useAuth } from "../contexts/AuthContext";

interface CarCardProps {
  car: Car;
  onBookNow?: (car: Car) => void;
  onViewDetails: (car: Car) => void;
}

const CarCard: React.FC<CarCardProps> = ({ car, onViewDetails }) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const { wishlistItems, toggleWishlist, togglingIds } = useWishlist();
  const isToggling = togglingIds.has(car.id);
  const { user } = useAuth();
  const isOwnCar = user?.id === car.ownerId;

  const isInWishlist =
    wishlistItems?.some((item) => item.carId === car.id) || false;
  const averageRating = car.rating?.average ?? 0;
  const totalReviews = car.rating?.totalReviews ?? 0;
  const totalTrips = car.rating?.totalTrips ?? 0;
  const cardYear = car.year ? String(car.year) : "";
  const displayTitle =
    car.make && car.model ? `${car.make} ${car.model}` : car.title.replace(/\s\d{4}$/, "");

  return (
    <div
      data-testid="car-card"
      className="bg-cruzo-dark rounded-lg shadow-sm border border-cruzo-gray overflow-hidden hover:shadow-md transition-all duration-300 group cursor-pointer w-full"
      onClick={() => onViewDetails(car)}
    >
      <div className="h-48 bg-cruzo-gray relative overflow-hidden">
        {imageLoading && (
          <div className="absolute inset-0 bg-cruzo-gray animate-pulse flex items-center justify-center">
            <div className="w-12 h-12 bg-cruzo-lightgray rounded-full"></div>
          </div>
        )}

        <img
          src={getImageUrl(car.images?.[0])}
          alt={car.title}
          className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
            imageLoading ? "opacity-0" : "opacity-100"
          }`}
          onLoad={() => setImageLoading(false)}
          onError={(e) => {
            setImageError(true);
            setImageLoading(false);
            if (e.currentTarget.src === fallbackImageUrl) return;
            e.currentTarget.src = fallbackImageUrl;
          }}
        />

        {imageError && (
          <div className="absolute inset-0 bg-cruzo-gray flex items-center justify-center">
            <div className="text-cruzo-lightgray text-center">
              <div className="w-12 h-12 mx-auto mb-2 bg-cruzo-lightgray rounded-full flex items-center justify-center">
                <span className="text-xs">🚗</span>
              </div>
              <p className="text-xs">Image unavailable</p>
            </div>
          </div>
        )}

        {isOwnCar && (
          <div className="absolute top-3 left-3">
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-700/90 text-white">
              Your listing
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3">
          <button
            data-testid="wishlist-toggle"
            onClick={async (e) => {
              e.stopPropagation();
              if (!user) {
                window.dispatchEvent(
                  new CustomEvent("open-auth-modal", {
                    detail: {
                      message: "Log in first to add cars to your wishlist.",
                    },
                  })
                );
                return;
              }
              await toggleWishlist(car.id);
            }}
            aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
            title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
            disabled={isToggling}
            className={`p-1 rounded-full transition-colors cursor-pointer ${
              isInWishlist
                ? "bg-red-500/90 hover:bg-red-600"
                : "bg-white/80 hover:bg-white"
            } ${isToggling ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {isInWishlist ? (
              <Heart
                data-testid="heart-filled"
                className="w-4 h-4 text-white fill-current"
              />
            ) : (
              <Heart
                data-testid="heart-empty"
                className="w-4 h-4 text-gray-600"
              />
            )}
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col h-40">
        <h3 data-testid="car-title" className="font-bold text-white text-lg mb-1.5 line-clamp-1">
          {displayTitle}
        </h3>

        <div className="flex items-center gap-1.5 mb-3 min-h-[20px] text-sm leading-5">
          {totalReviews > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="font-semibold text-white">{averageRating.toFixed(1)}</span>
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              {totalTrips > 0 && (
                <span className="text-cruzo-lightgray">
                  ({totalTrips} {totalTrips === 1 ? "trip" : "trips"})
                </span>
              )}
            </span>
          )}

          {totalReviews > 0 && cardYear && (
            <span className="text-cruzo-lightgray">·</span>
          )}

          {cardYear && <span className="text-cruzo-lightgray">{cardYear}</span>}

          {totalReviews === 0 && (
            <>
              {cardYear && <span className="text-cruzo-lightgray">·</span>}
              <span className="text-cruzo-lightgray">New listing</span>
            </>
          )}
        </div>

        <div className="mt-auto">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-white">Price</span>
            <div className="flex items-center gap-1">
              <p data-testid="car-price" className="text-lg font-bold text-white">
                ${Math.floor(car.pricePerDay)}
              </p>
              <p className="text-sm text-cruzo-lightgray">/day</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
