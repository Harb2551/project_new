import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../contexts/WishlistContext";
import Loading from "../components/Loading";
import CarCard from "../components/CarCard";
import InlineAlert from "../components/InlineAlert";

const Wishlist: React.FC = () => {
  const navigate = useNavigate();
  const { wishlistItems, loading, errors } = useWishlist();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCarDetails = (car: any) => {
    navigate(`/cars/${car.id}`, { state: { car } });
  };

  if (loading.wishlist) {
    return (
      <div data-testid="wishlist-loading" className="bg-cruzo-black min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Loading size="lg" text="Loading your wishlist..." />
        </div>
      </div>
    );
  }

  if (errors.wishlist) {
    return (
      <div data-testid="wishlist-error" className="bg-cruzo-black min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <InlineAlert
            title="Error loading wishlist"
            message={errors.wishlist}
          />
        </div>
      </div>
    );
  }

  return (
    <div data-testid="wishlist-page" className="bg-cruzo-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 data-testid="wishlist-title" className="text-3xl font-bold text-white mb-2">
            My Wishlist
          </h1>
          <p data-testid="wishlist-count" className="text-cruzo-lightgray">
            {wishlistItems.length === 0
              ? "No cars in your wishlist yet"
              : `${wishlistItems.length} car${
                  wishlistItems.length === 1 ? "" : "s"
                } in your wishlist`}
          </p>
        </div>

        {wishlistItems.length === 0 ? (
          <div data-testid="wishlist-empty" className="text-center py-20">
            <Heart className="w-16 h-16 text-cruzo-lightgray mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Your wishlist is empty
            </h3>
            <p className="text-cruzo-lightgray mb-6">
              Start exploring cars and add them to your wishlist!
            </p>
            <button
              data-testid="browse-cars-button"
              onClick={() => navigate("/")}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              Browse Cars
            </button>
          </div>
        ) : (
          <div data-testid="wishlist-items" className="grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 min-[1200px]:grid-cols-4 gap-4 sm:gap-6">
            {wishlistItems.map((item) => (
              <div key={item.id} data-testid="wishlist-item">
                <CarCard
                  car={item.car}
                  onViewDetails={handleCarDetails}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
