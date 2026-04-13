import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Star, Users, Leaf, Settings, CheckCircle, Pencil, Trash2 } from 'lucide-react';
import { toast } from "sonner";
import type { Car, Review } from '../types';
import { useCarRental } from '../hooks/useCarRental';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { getImageUrl, fallbackImageUrl } from '../utils';
import { reviewsApi, handleApiError } from '../services/api';
import BookingForm from '../components/BookingForm';
import Loading from '../components/Loading';
import AuthModal from '../components/AuthModal';

const CarDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { fetchCarById, createBooking, loading, errors } = useCarRental();
  const { checkWishlistStatus } = useWishlist();
  const { user, refreshUser } = useAuth();
  
  const [car, setCar] = useState<Car | null>(location.state?.car || null);
  const [currentImageIndex] = useState(0);
  const [searchData] = useState(location.state?.searchData || null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);

  const isOwnCar = user && car ? user.id === car.ownerId : false;

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!id) {
      navigate("/");
      return;
    }

    fetchCarById(id).then((fetchedCar) => {
      if (fetchedCar) {
        setCar(fetchedCar);
      } else {
        navigate("/");
      }
    });
  }, [id, fetchCarById, navigate]);

  useEffect(() => {
    if (!car || !user) {
      setIsInWishlist(false);
      return;
    }
    checkWishlistStatus(car.id).then(setIsInWishlist);
  }, [car, user, checkWishlistStatus]);

  const handleBookingSubmit = async (bookingData: any) => {
    const success = await createBooking(bookingData);
    if (success) {
      navigate('/bookings', { 
        state: { 
          message: 'Booking created successfully! You can view it below.' 
        }
      });
    }
    return success;
  };

  const handleLoginRequired = () => {
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = async () => {
    setIsAuthModalOpen(false);
    await refreshUser();
  };
  const handleManageOwnCar = () => {
    navigate("/my-cars");
  };

  if (!car) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Loading size="lg" text="Loading car details..." />
      </div>
    );
  }
  const averageRating = car.rating?.average ?? 0;
  const totalReviews = car.rating?.totalReviews ?? 0;
  const totalTrips = car.rating?.totalTrips ?? 0;
  const displayTitle =
    car.make && car.model ? `${car.make} ${car.model}` : car.title.replace(/\s\d{4}$/, "");
  const metaParts: string[] = [];
  if (car.year) metaParts.push(String(car.year));
  if (car.edition) metaParts.push(car.edition);

  return (
    <div className="min-h-screen bg-cruzo-black">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2">{displayTitle}</h1>
          <div className="flex items-center flex-wrap gap-x-2 text-cruzo-lightgray text-base sm:text-xl leading-none mb-6">
            {totalReviews > 0 && (
              <div className="flex items-center gap-1 text-cruzo-lightgray">
                <span className="text-white">{averageRating.toFixed(1)}</span>
                <Star className="w-5 h-5 text-yellow-500 fill-current translate-y-[0.5px]" />
                {totalTrips > 0 && (
                  <span className="text-cruzo-lightgray">({totalTrips} trips)</span>
                )}
              </div>
            )}
            {totalReviews > 0 && metaParts.length > 0 && (
              <span>·</span>
            )}
            {metaParts.length > 0 && (
              <span>{metaParts.join(" ")}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              {isOwnCar && (
                <div className="flex items-center space-x-1 bg-purple-900/50 text-purple-300 px-3 py-1 rounded-full text-sm font-medium">
                  <span>Your listing</span>
                </div>
              )}
              {isInWishlist && (
                <div className="flex items-center space-x-1 bg-red-900/50 text-red-300 px-3 py-1 rounded-full text-sm font-medium">
                  <Heart className="w-4 h-4" />
                  <span>In Wishlist</span>
                </div>
              )}
            </div>
            {car.hostInfo?.isAllStarHost && (
              <div className="flex items-center space-x-1 bg-purple-900/50 text-purple-300 px-3 py-1 rounded-full text-sm font-medium">
                <Star className="w-4 h-4" />
                <span>All-Star Host</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mb-8">
            <div className="flex items-center space-x-2 bg-cruzo-dark text-gray-300 px-3 py-2 rounded-full text-sm">
              <Users className="w-4 h-4" />
              <span>{car.features?.seats || 5} seats</span>
            </div>
            <div className="flex items-center space-x-2 bg-cruzo-dark text-gray-300 px-3 py-2 rounded-full text-sm">
              <Leaf className="w-4 h-4" />
              <span>{car.features?.fuelType || 'Petrol'}</span>
            </div>
            <div className="flex items-center space-x-2 bg-cruzo-dark text-gray-300 px-3 py-2 rounded-full text-sm">
              <Settings className="w-4 h-4" />
              <span>{car.features?.transmission || 'Automatic'} transmission</span>
            </div>
          </div>
        </div>

        {/* Images — full-width above the grid so they always appear first on mobile */}
        <div className="mb-6">
          <div className="relative mb-3">
            <img
              src={getImageUrl(car.images?.[currentImageIndex] || car.images?.[0])}
              alt={car.title}
              className="w-full h-56 sm:h-96 object-cover rounded-lg"
              onError={(e) => {
                if (e.currentTarget.src === fallbackImageUrl) return;
                e.currentTarget.src = fallbackImageUrl;
              }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
            {(car.images || []).map((imageSrc, index) => (
              <div key={index} className="relative">
                <img
                  src={getImageUrl(imageSrc)}
                  alt={`${car.title} - Image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    if (e.currentTarget.src === fallbackImageUrl) return;
                    e.currentTarget.src = fallbackImageUrl;
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1">
            <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-6 mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Hosted by</h3>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">
                    {car.hostInfo?.name?.charAt(0) || 'W'}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-white text-lg">{car.hostInfo?.name || 'Waqas'}</h4>
                  <p className="text-cruzo-lightgray">
                    {(car.hostInfo?.totalTrips ?? 0)} trips • Joined {car.hostInfo?.joinDate || 'Mar 2024'}
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    {(car.hostInfo?.hostRating ?? 0) > 0 && (
                      <div className="flex items-center space-x-1 bg-cruzo-gray text-gray-300 px-2 py-1 rounded-full text-sm">
                        <span className="font-semibold">{(car.hostInfo!.hostRating!).toFixed(1)}</span>
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      </div>
                    )}
                    {car.hostInfo?.isAllStarHost && (
                      <div className="flex items-center space-x-1 bg-purple-900/50 text-purple-300 px-2 py-1 rounded-full text-sm font-medium">
                        <Star className="w-3 h-3" />
                        <span>All-Star Host</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {car.hostInfo?.isAllStarHost && (
                <p className="text-sm text-gray-300 bg-purple-900/30 p-3 rounded-lg">
                  <strong>All-Star Host:</strong> All-Star Hosts like {car.hostInfo?.name || 'Waqas'} are the top-rated and most experienced hosts on Cruzo.
                </p>
              )}
            </div>

            <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-6 mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Vehicle features</h3>
              <div className="grid grid-cols-1 min-[600px]:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-white mb-3">Safety</h4>
                  <ul className="space-y-2">
                    {car.features?.safety?.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    )) || (
                      <>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">Adaptive cruise control</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">Backup camera</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-white mb-3">Device connectivity</h4>
                  <ul className="space-y-2">
                    {car.features?.connectivity?.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    )) || (
                      <>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">AUX input</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">Bluetooth</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">USB charger</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-300">USB input</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            {car && (
              <ReviewSection
                carId={car.id}
                onLoginRequired={handleLoginRequired}
                onRatingMetaChange={(average, totalReviews) => {
                  setCar((prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      rating: {
                        ...(prev.rating || {}),
                        average,
                        totalReviews,
                      },
                    };
                  });
                }}
              />
            )}
          </div>

          <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="sticky top-24">
              {isOwnCar ? (
                <div className="space-y-3">
                  <div className="pointer-events-none select-none opacity-65">
                    <BookingForm
                      car={car}
                      onSubmit={async () => false}
                      loading={false}
                      error={null}
                      searchData={searchData}
                      onLoginRequired={handleLoginRequired}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleManageOwnCar}
                    className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
                  >
                    Manage in My Cars
                  </button>
                  <p className="text-center text-xs text-cruzo-lightgray">
                    Preview mode: booking is disabled for your own listing.
                  </p>
                </div>
              ) : (
                <BookingForm
                  car={car}
                  onSubmit={handleBookingSubmit}
                  loading={loading.createBooking}
                  error={errors.createBooking}
                  searchData={searchData}
                  onLoginRequired={handleLoginRequired}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
};

const StarInput: React.FC<{ value: number; onChange: (v: number) => void }> = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
          className="focus:outline-none"
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              n <= (hovered || value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const StarDisplay: React.FC<{ value: number; size?: string }> = ({ value, size = 'w-4 h-4' }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        className={`${size} ${n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'}`}
      />
    ))}
  </div>
);

const ReviewSection: React.FC<{
  carId: string;
  onLoginRequired: () => void;
  onRatingMetaChange?: (average: number, totalReviews: number) => void;
}> = ({ carId, onLoginRequired, onRatingMetaChange }) => {
  const { user } = useAuth();
  const reviewFieldClass =
    "w-full px-3 py-2 border rounded-lg bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent border-cruzo-gray";
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  const myReview = reviews.find((r) => r.userId === user?.id);

  useEffect(() => {
    loadReviews(true);
  }, [carId]);

  const loadReviews = async (initial = false) => {
    if (initial) setLoading(true);
    try {
      const res = await reviewsApi.getByCarId(carId);
      const sorted = [...res.data].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      setReviews(sorted);
      setReviewCount(res.count);
      setAverageRating(res.averageRating);
      onRatingMetaChange?.(res.averageRating, res.count);
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      if (initial) setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRating || newRating < 1 || !newComment.trim()) return;
    setSubmitting(true);
    try {
      await reviewsApi.create(carId, { rating: newRating, comment: newComment.trim() });
      toast.success("Review posted successfully!");
      setNewComment('');
      setNewRating(0);
      await loadReviews();
    } catch (err: any) {
      toast.error(handleApiError(err));
      const status = err?.response?.status;
      if (status === 403 || status === 409) {
        setNewComment('');
        setNewRating(0);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (reviewId: string) => {
    if (!editComment.trim()) return;
    setSubmitting(true);
    try {
      await reviewsApi.update(reviewId, { rating: editRating, comment: editComment.trim() });
      toast.success("Review updated successfully!");
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await reviewsApi.remove(reviewId);
      toast.success("Review deleted successfully!");
      await loadReviews();
    } catch (err) {
      toast.error(handleApiError(err));
    }
  };

  const startEdit = (review: Review) => {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  return (
    <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-6 mb-8 relative">
      {/* Header — rating summary */}
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xl font-semibold text-white">Reviews</h3>
      </div>

      {reviews.length > 0 && (
        <div className="flex items-center gap-2 mb-6">
          <span className="text-3xl font-bold text-white">{averageRating.toFixed(1)}</span>
          <div className="flex flex-col gap-0.5">
            <StarDisplay value={Math.round(averageRating)} />
            <span className="text-cruzo-lightgray text-xs">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        </div>
      )}

      {/* Review list */}
      {loading ? (
        <div className="py-6 text-center text-cruzo-lightgray text-sm">Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="py-6">
          <p className="text-center text-cruzo-lightgray text-sm">No reviews yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-cruzo-gray">
          {reviews.map((review) => (
            <div key={review.id} className="py-5 first:pt-0">
              {editingId === review.id ? (
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {review.userName.charAt(0).toUpperCase()}
                    </div>
                    <StarInput
                      value={editRating}
                      onChange={(value) => {
                        setEditRating(value);
                      }}
                    />
                  </div>
                  <textarea
                    className={`${reviewFieldClass} resize-none`}
                    rows={3}
                    value={editComment}
                    onChange={(e) => {
                      setEditComment(e.target.value);
                    }}
                    aria-label="Edit review"
                    placeholder="Update your review..."
                  />
                  <div className="flex gap-2 mt-2 justify-end">
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); }}
                      className="px-3 py-1.5 text-sm border border-cruzo-gray text-gray-300 rounded-lg hover:bg-cruzo-gray"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdate(review.id)}
                      disabled={submitting || !editComment.trim()}
                      className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                    >
                      {submitting ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Reviewer row */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-purple-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white text-sm font-semibold leading-tight">{review.userName}</p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {new Date(review.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'short', year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    {user?.id === review.userId && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(review)}
                          aria-label="Edit review"
                          title="Edit review"
                          className="text-gray-500 hover:text-white p-1 rounded transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(review.id)}
                          aria-label="Delete review"
                          title="Delete review"
                          className="text-gray-500 hover:text-red-400 p-1 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  {/* Stars below name */}
                  <div className="mt-2 ml-12">
                    <StarDisplay value={review.rating} />
                    {review.comment && (
                      <p className="text-gray-300 text-sm mt-2 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Write a review — shown after existing reviews */}
      {user && !myReview && (
        <div className="border-t border-cruzo-gray pt-5 mt-6">
          <p className="text-sm font-semibold text-white mb-3">Write a review</p>
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <StarInput
                value={newRating}
                onChange={(value) => {
                  setNewRating(value);
                }}
              />
            </div>
            <textarea
              className={`${reviewFieldClass} resize-none`}
              rows={3}
              placeholder="Share your experience with this car..."
              value={newComment}
              onChange={(e) => {
                setNewComment(e.target.value);
              }}
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={submitting || newRating < 1 || !newComment.trim()}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Posting...' : 'Post Review'}
              </button>
            </div>
          </form>
        </div>
      )}

      {!user && (
        <div className="border-t border-cruzo-gray pt-5 mt-6">
          <p className="text-sm text-cruzo-lightgray">
            <span
              className="text-purple-400 cursor-pointer hover:underline"
              onClick={onLoginRequired}
            >
              Log in
            </span>{' '}
            to leave a review.
          </p>
        </div>
      )}
    </div>
  );
};

export default CarDetails;