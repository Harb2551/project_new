import type {
  Car,
  CarFormData,
  Booking,
  BookingFormData,
  CarFilters,
  ApiResponse,
  WishlistItem,
  WishlistStatus,
  Review,
  ReviewFormData,
  ReviewsResponse,
  DiscountCodeValidation,
  DiscountCodeSummary,
} from "../types";
import { baseURL } from "../utils";

const API_BASE = `${baseURL}/api`;

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('token');

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error: any = new Error(errorData.message || `HTTP ${response.status}`);
    error.response = { data: errorData, status: response.status };
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const carsApi = {
  getAll: async (filters?: CarFilters): Promise<Car[]> => {
    const params = new URLSearchParams();

    if (filters?.location) params.append("location", filters.location);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const queryString = params.toString();
    const url = queryString ? `/cars/?${queryString}` : "/cars/";

    const response = await fetchApi<ApiResponse<Car[]>>(url);
    return response.data;
  },

  getById: async (id: string): Promise<Car> => {
    const response = await fetchApi<ApiResponse<Car>>(`/cars/${id}`);
    return response.data;
  },

  getCarRentals: async (carId: string): Promise<Booking[]> => {
    const response = await fetchApi<ApiResponse<Booking[]>>(
      `/cars/${carId}/rentals`
    );
    return response.data || [];
  },

  calculateBookingPrice: async (params: {
    carId: string;
    startDate: string;
    endDate: string;
    discountCode?: string;
  }) => {
    return await fetchApi<ApiResponse<any>>("/bookings/calculate-price", {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  getMyCars: async (): Promise<Car[]> => {
    const response = await fetchApi<ApiResponse<Car[]>>("/cars/my-cars");
    return response.data;
  },

  host: async (data: CarFormData): Promise<Car> => {
    const response = await fetchApi<ApiResponse<Car>>("/cars/host", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  update: async (id: string, data: Partial<CarFormData>): Promise<Car> => {
    const response = await fetchApi<ApiResponse<Car>>(`/cars/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  remove: async (id: string): Promise<void> => {
    await fetchApi<ApiResponse<void>>(`/cars/${id}`, { method: 'DELETE' });
  },
};

export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    const response = await fetchApi<ApiResponse<Booking[]>>("/bookings/");
    return response.data;
  },

  create: async (bookingData: BookingFormData): Promise<Booking> => {
    const response = await fetchApi<ApiResponse<Booking>>("/bookings/", {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
    return response.data;
  },

  cancel: async (id: string): Promise<Booking> => {
    const response = await fetchApi<ApiResponse<Booking>>(
      `/bookings/${id}/cancel`,
      { method: 'PUT' }
    );
    return response.data;
  },

};

export const discountCodesApi = {
  validate: async (
    code: string,
    startDate?: string,
    endDate?: string
  ): Promise<DiscountCodeValidation | undefined> => {
    const response = await fetchApi<ApiResponse<DiscountCodeValidation>>(
      "/discount-codes/validate",
      {
        method: "POST",
        body: JSON.stringify({ code, startDate, endDate }),
      }
    );
    return response.data;
  },

  getAll: async (startDate?: string, endDate?: string): Promise<DiscountCodeSummary[]> => {
    const query = new URLSearchParams();
    if (startDate) query.set("startDate", startDate);
    if (endDate) query.set("endDate", endDate);
    const response = await fetchApi<ApiResponse<DiscountCodeSummary[]>>(
      `/discount-codes${query.toString() ? `?${query.toString()}` : ""}`
    );
    return response.data;
  },
};

export const authApi = {
  me: async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const res = await fetchApi<
      ApiResponse<{ id: string; name: string; email: string } | null>
    >("/auth/me");
    return res.data;
  },
  signup: async (name: string, email: string, password: string) => {
    const res = await fetchApi<
      ApiResponse<{ id: string; name: string; email: string }> & { token: string }
    >("/auth/signup", {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (res.token) localStorage.setItem('token', res.token);
    return res.data;
  },
  login: async (email: string, password: string) => {
    const res = await fetchApi<
      ApiResponse<{ id: string; name: string; email: string }> & { token: string }
    >("/auth/login", {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) localStorage.setItem('token', res.token);
    return res.data;
  },
  logout: async () => {
    localStorage.removeItem('token');
    await fetchApi<ApiResponse<null>>("/auth/logout", { method: 'POST' });
  },
};

export const wishlistApi = {
  getAll: async (): Promise<WishlistItem[]> => {
    const response = await fetchApi<ApiResponse<WishlistItem[]>>("/wishlist");
    return response.data;
  },
  add: async (carId: string): Promise<string> => {
    const res = await fetchApi<{ success: boolean; message?: string }>(`/wishlist/${carId}`, { method: 'POST' });
    return res.message ?? "Added to wishlist";
  },
  remove: async (carId: string): Promise<string> => {
    const res = await fetchApi<{ success: boolean; message?: string }>(`/wishlist/${carId}`, { method: 'DELETE' });
    return res.message ?? "Removed from wishlist";
  },
  checkStatus: async (carId: string): Promise<WishlistStatus> => {
    const response = await fetchApi<ApiResponse<WishlistStatus>>(
      `/wishlist/${carId}/status`
    );
    return response.data;
  },
};

export const reviewsApi = {
  getByCarId: async (carId: string): Promise<ReviewsResponse> => {
    return await fetchApi<ReviewsResponse>(`/cars/${carId}/reviews`);
  },

  create: async (carId: string, data: ReviewFormData): Promise<Review> => {
    const response = await fetchApi<ApiResponse<Review>>(`/cars/${carId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  update: async (reviewId: string, data: Partial<ReviewFormData>): Promise<Review> => {
    const response = await fetchApi<ApiResponse<Review>>(`/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  remove: async (reviewId: string): Promise<void> => {
    await fetchApi<ApiResponse<void>>(`/reviews/${reviewId}`, { method: 'DELETE' });
  },
};

export const handleApiError = (error: any): string => {
  const apiMessage = error?.response?.data?.message;
  const apiError = error?.response?.data?.error;
  if (typeof apiError === "string") {
    return apiError;
  }
  if (Array.isArray(apiError) && apiError.length > 0) {
    return String(apiError[0]);
  }
  if (apiError && typeof apiError === "object") {
    const firstValue = Object.values(apiError)[0];
    if (Array.isArray(firstValue) && firstValue.length > 0) {
      return String(firstValue[0]);
    }
    if (typeof firstValue === "string") {
      return firstValue;
    }
  }
  if (typeof apiMessage === "string") {
    return apiMessage;
  }
  if (Array.isArray(apiMessage) && apiMessage.length > 0) {
    return String(apiMessage[0]);
  }
  if (apiMessage && typeof apiMessage === "object") {
    const firstValue = Object.values(apiMessage)[0];
    if (Array.isArray(firstValue) && firstValue.length > 0) {
      return String(firstValue[0]);
    }
    if (typeof firstValue === "string") {
      return firstValue;
    }
  }
  if (error.message) {
    return error.message;
  }
  return "An unexpected error occurred";
};
