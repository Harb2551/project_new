import fallbackCarImage from "../assets/hero-bg.jpg";

const generateBaseURL = (): string => {
  return (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
};

export const baseURL = generateBaseURL();
export const fallbackImageUrl = fallbackCarImage;

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};


export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
};

export const formatDateForInput = (dateString: string): string => {
  const date = new Date(dateString);
  return toDateInputValue(date);
};

export const toDateInputValue = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const toPickerDateFromDateString = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split("-").map((part) => parseInt(part, 10));
  return new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
};

export const getUtcTodayPickerDate = (): Date => {
  const now = new Date();
  return new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12, 0, 0, 0);
};

export const getUtcTodayDateString = (): string => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const buildUtcDateTime = (dateStr: string, time: Date | null): Date => {
  const [year, month, day] = dateStr.split("-").map((part) => parseInt(part, 10));
  const hours = time ? time.getHours() : 0;
  const minutes = time ? time.getMinutes() : 0;
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1, hours, minutes, 0, 0));
};

export const calculateRentalDuration = (
  startDate: string | Date,
  endDate: string | Date
): number => {
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const end = typeof endDate === "string" ? new Date(endDate) : endDate;
  const diffMs = end.getTime() - start.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  const fullDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return fullDays === 0 ? 1 : fullDays;
};


export const formatPrice = (price: number): string => {
  const safe = isNaN(price) || price == null ? 0 : price;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(safe);
};


export const calculateDays = (startDate: string, endDate: string): number => {
  const start = new Date(startDate + (startDate.includes('T') ? '' : 'T00:00:00Z'));
  const end = new Date(endDate + (endDate.includes('T') ? '' : 'T00:00:00Z'));
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

export const calculateTotalPrice = (
  pricePerDay: number,
  startDate: string,
  endDate: string
): number => {
  const days = calculateRentalDuration(startDate, endDate);
  return days * pricePerDay;
};


export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidDateRange = (
  startDate: string,
  endDate: string
): boolean => {
  const start = new Date(startDate + "T00:00:00Z");
  const end = new Date(endDate + "T00:00:00Z");
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const isStartValid = start >= todayUtc;
  const isEndAfterStart = end > start;

  return isStartValid && isEndAfterStart;
};


export const getImageUrl = (imageUrl: string): string => {
  if (!imageUrl || imageUrl.includes("example.com")) {
    return fallbackImageUrl;
  }
  if (imageUrl.startsWith("/assets/")) {
    return `${baseURL}${imageUrl}`;
  }
  return imageUrl;
};


export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + "...";
};


export const getStatusColor = (status: string): string => {
  switch (status) {
    case "confirmed":
      return "text-green-600 bg-green-100";
    case "cancelled":
      return "text-red-600 bg-red-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
};


export const checkDateOverlap = (
  startDate1: string,
  endDate1: string,
  startDate2: string,
  endDate2: string
): boolean => {
  const start1 = new Date(startDate1 + (startDate1.includes('T') ? '' : 'T00:00:00Z'));
  const end1 = new Date(endDate1 + (endDate1.includes('T') ? '' : 'T00:00:00Z'));
  const start2 = new Date(startDate2 + (startDate2.includes('T') ? '' : 'T00:00:00Z'));
  const end2 = new Date(endDate2 + (endDate2.includes('T') ? '' : 'T00:00:00Z'));

  return start1 <= end2 && end1 >= start2;
};

export const getAvailabilityMessage = (
  isAvailable: boolean,
  conflictDates?: string
): string => {
  if (isAvailable) {
    return "Available for your selected dates";
  }
  const suffix = conflictDates ? ` (booked ${conflictDates})` : "";
  return `Not available for selected dates${suffix}`;
};

