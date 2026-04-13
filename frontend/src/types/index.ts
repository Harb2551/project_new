
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
  error?: string;
}


export interface Car {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  pricePerDay: number;
  location: string;
  images: string[];
  available: boolean;
  createdAt: string;
  updatedAt: string;
  
  edition?: string;
  year?: number;
  make?: string;
  model?: string;
  features?: {
    seats?: number;
    transmission?: string;
    fuelType?: string;
    safety?: string[];
    connectivity?: string[];
  };
  rating?: {
    average?: number;
    totalReviews?: number;
    totalTrips?: number;
  };
  hostInfo?: {
    name?: string;
    joinDate?: string;
    totalTrips?: number;
    isAllStarHost?: boolean;
    hostRating?: number;
  };
}


export interface Booking {
  id: string;
  carId: string;
  renterName: string;
  renterEmail: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  carDetails?: {
    id: string;
    title: string;
    location: string;
    pricePerDay: number;
    images: string[];
  };
}


export interface BookingFormData {
  carId: string;
  renterName: string;
  renterEmail: string;
  startDate: string;
  endDate: string;
  discountCode?: string;
}

export interface CarFilters {
  location?: string;
  startDate?: string;
  endDate?: string;
}

export interface CarFormData {
  title: string;
  description: string;
  pricePerDay?: number;
  location: string;
  edition?: string;
  year?: number;
  make?: string;
  model?: string;
  images?: string[];
  features?: {
    seats?: number;
    transmission?: string;
    fuelType?: string;
    safety?: string[];
    connectivity?: string[];
  };
  available: boolean;
}


export interface LoadingState {
  cars: boolean;
  bookings: boolean;
  createBooking: boolean;
}

export interface ErrorState {
  cars: string | null;
  bookings: string | null;
  createBooking: string | null;
  wishlist: string | null;
}


export interface WishlistItem {
  id: string;
  userId: string;
  carId: string;
  createdAt: string;
  car: Car;
}

export interface WishlistStatus {
  isInWishlist: boolean;
  carId: string;
}

export interface Review {
  id: string;
  carId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewFormData {
  rating: number;
  comment: string;
}

export interface ReviewsResponse {
  success: boolean;
  count: number;
  averageRating: number;
  canReview?: boolean;
  reviewEligibilityMessage?: string | null;
  data: Review[];
}

export interface DiscountCodeValidation {
  code: string;
  discountPercent: number;
  minBookingDays?: number;
}

export interface DiscountCodeSummary {
  code: string;
  discountPercent: number;
  maxUses: number;
  maxUsesPerUser: number;
  minBookingDays: number;
  currentUses: number;
  expiryDate: string | null;
  isActive: boolean;
  canUse: boolean;
  status: string;
}
