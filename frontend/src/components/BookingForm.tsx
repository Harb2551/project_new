import { useState, useEffect, useRef } from "react";
import type { Car, BookingFormData, DiscountCodeValidation, DiscountCodeSummary } from "../types";
import {
  buildUtcDateTime,
  calculateRentalDuration,
  calculateTotalPrice,
  formatPrice,
  getUtcTodayDateString,
  getUtcTodayPickerDate,
  isValidEmail,
  toDateInputValue,
  toPickerDateFromDateString,
} from "../utils";
import { carsApi, discountCodesApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { MapPin, Edit3, Calendar, Clock, LogIn, Tag } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import InlineAlert from "./InlineAlert";

interface BookingFormProps {
  car: Car;
  onSubmit: (data: BookingFormData) => Promise<boolean>;
  loading?: boolean;
  error?: string | null;
  searchData?: {
    location: string;
    fromDate: Date | null;
    fromTime: Date | null;
    untilDate: Date | null;
    untilTime: Date | null;
  } | null;
  onLoginRequired?: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({
  car,
  onSubmit,
  loading = false,
  error,
  searchData,
  onLoginRequired,
}) => {
  const [formData, setFormData] = useState<BookingFormData>({
    carId: car.id,
    renterName: "",
    renterEmail: "",
    startDate: searchData?.fromDate
      ? toDateInputValue(searchData.fromDate)
      : "",
    endDate: searchData?.untilDate
      ? toDateInputValue(searchData.untilDate)
      : "",
    discountCode: "",
  });

  const [discountCodeInput, setDiscountCodeInput] = useState("");
  const [discountApplying, setDiscountApplying] = useState(false);
  const [validatedDiscount, setValidatedDiscount] = useState<DiscountCodeValidation | null>(null);
  const [backendPrice, setBackendPrice] = useState<{
    basePrice: number;
    totalPrice: number;
    days: number;
    discount: { code: string; amount: number } | null;
  } | null>(null);

  const [timeData, setTimeData] = useState({
    startTime: searchData?.fromTime || null,
    endTime: searchData?.untilTime || null,
  });

  const [availableDiscountCodes, setAvailableDiscountCodes] = useState<DiscountCodeSummary[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const { user: currentUser } = useAuth();
  const latestPriceRequestRef = useRef(0);
  const [rawBookings, setRawBookings] = useState<
    Array<{ startDate: string; endDate: string }>
  >([]);

  const handleInputChange = (field: keyof BookingFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleTimeChange = (
    field: "startTime" | "endTime",
    value: Date | null
  ) => {
    setTimeData((prev) => ({ ...prev, [field]: value }));
  };

  const filterPassedTime = (time: Date, selectedDate: string | undefined) => {
    if (!selectedDate) return true;

    if (selectedDate === getUtcTodayDateString()) {
      const now = new Date();
      const currentHour = now.getUTCHours();
      const currentMinute = now.getUTCMinutes();
      const selectedHour = time.getHours();
      const selectedMinute = time.getMinutes();

      if (selectedHour > currentHour) return true;
      if (selectedHour === currentHour && selectedMinute > currentMinute) return true;

      return false;
    }

    return true;
  };

  const filterEndTime = (time: Date) => {
    if (!filterPassedTime(time, formData.endDate)) {
      return false;
    }

    if (
      !formData.startDate ||
      !formData.endDate ||
      !timeData.startTime ||
      formData.startDate !== formData.endDate
    ) {
      return true;
    }

    const startHour = timeData.startTime.getHours();
    const startMinute = timeData.startTime.getMinutes();
    const endHour = time.getHours();
    const endMinute = time.getMinutes();

    return endHour > startHour || (endHour === startHour && endMinute > startMinute);
  };

  const fetchBookedDates = async () => {
    try {
      const carRentals = (await carsApi.getCarRentals(car.id)) || [];
      const confirmed: Array<{ startDate: string; endDate: string }> = [];

      if (Array.isArray(carRentals)) {
        carRentals.forEach((booking) => {
          if (booking.status === "confirmed") {
            confirmed.push({
              startDate: booking.startDate,
              endDate: booking.endDate,
            });
          }
        });
      }

      setRawBookings(confirmed);
    } catch (error) {
      console.error("Error fetching booked dates:", error);
      setRawBookings([]);
    }
  };

  useEffect(() => {
    if (currentUser && (!formData.renterName || !formData.renterEmail)) {
      setFormData((prev) => ({
        ...prev,
        renterName: prev.renterName || currentUser.name,
        renterEmail: prev.renterEmail || currentUser.email,
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    fetchBookedDates();
  }, [car.id]);

  const bookedIntervals = rawBookings.map((b) => ({
    start: new Date(b.startDate),
    end: new Date(b.endDate),
  }));

  const getSelectedDateRangeIso = (): { startDate?: string; endDate?: string } => {
    if (!formData.startDate || !formData.endDate || !timeData.startTime || !timeData.endTime) {
      return {};
    }
    return {
      startDate: buildUtcDateTime(formData.startDate, timeData.startTime).toISOString(),
      endDate: buildUtcDateTime(formData.endDate, timeData.endTime).toISOString(),
    };
  };

  useEffect(() => {
    if (!currentUser) return;
    const { startDate, endDate } = getSelectedDateRangeIso();
    if (!startDate || !endDate) {
      setAvailableDiscountCodes([]);
      return;
    }
    discountCodesApi.getAll(startDate, endDate).then(setAvailableDiscountCodes).catch(() => {
      setAvailableDiscountCodes([]);
    });
  }, [currentUser, formData.startDate, formData.endDate, timeData.startTime, timeData.endTime]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    
    if (!currentUser) {
      return false;
    }

    if (!formData.renterName.trim()) {
      errors.renterName = "Name is required";
    }

    if (!formData.renterEmail.trim()) {
      errors.renterEmail = "Email is required";
    } else if (!isValidEmail(formData.renterEmail)) {
      errors.renterEmail = "Please enter a valid email address";
    }

    if (!formData.startDate) {
      errors.startDate = "Pick-up date is required";
    }

    
    if (!timeData.startTime) {
      errors.startDate = "Pick-up time is required";
    }

    if (!formData.endDate) {
      errors.endDate = "Return date is required";
    }

    
    if (!timeData.endTime) {
      errors.endDate = "Return time is required";
    }

    if (
      formData.startDate &&
      formData.endDate &&
      timeData.startTime &&
      timeData.endTime
    ) {
      const startUtc = buildUtcDateTime(formData.startDate, timeData.startTime);
      const endUtc = buildUtcDateTime(formData.endDate, timeData.endTime);

      if (endUtc <= startUtc) {
        errors.endDate = "Return time must be after pickup time";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchPriceFromBackend = async (explicitCode?: string) => {
    if (!formData.startDate || !formData.endDate || !timeData.startTime || !timeData.endTime || !currentUser) {
      return;
    }

    const startUtc = buildUtcDateTime(formData.startDate, timeData.startTime);
    const endUtc = buildUtcDateTime(formData.endDate, timeData.endTime);

    if (endUtc <= startUtc) {
      setBackendPrice(null);
      return;
    }

    const codeToSend = explicitCode ?? (formData.discountCode || "");

    const requestId = ++latestPriceRequestRef.current;
    const response = await carsApi.calculateBookingPrice({
      carId: car.id,
      startDate: startUtc.toISOString(),
      endDate: endUtc.toISOString(),
      discountCode: codeToSend || undefined,
    });

    if (requestId !== latestPriceRequestRef.current) {
      return;
    }

    if (response.success) {
      setBackendPrice(response.data);
    }
  };

  const applyCode = async (codeToApply: string) => {
    if (!codeToApply) return;

    if (formData.discountCode === codeToApply) {
      setFormErrors((prev) => ({ ...prev, discount: "This code has already been applied." }));
      return;
    }

    setDiscountApplying(true);
    setFormErrors((prev) => ({ ...prev, discount: "" }));
    try {
      const result = await discountCodesApi.validate(
        codeToApply,
        getSelectedDateRangeIso().startDate,
        getSelectedDateRangeIso().endDate
      );
      const appliedCode = result?.code || codeToApply;
      setFormData((prev) => ({ ...prev, discountCode: appliedCode }));
      const fallback = availableDiscountCodes.find((c) => c.code === appliedCode);
      const info: DiscountCodeValidation | undefined =
        result ?? (fallback ? { code: fallback.code, discountPercent: fallback.discountPercent, minBookingDays: fallback.minBookingDays } : undefined);
      if (info) setValidatedDiscount(info);
      setDiscountCodeInput("");
      fetchPriceFromBackend(appliedCode).catch(() => {});
    } catch (err: any) {
      setFormErrors((prev) => ({
        ...prev,
        discount: err.response?.data?.message || "Invalid discount code.",
      }));
    } finally {
      setDiscountApplying(false);
    }
  };

  const handleApplyDiscount = () => applyCode(discountCodeInput.trim().toUpperCase());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    
    if (!currentUser) {
      if (onLoginRequired) {
        onLoginRequired();
      }
      return;
    }

    if (!validateForm()) {
      return;
    }

    const startUtc = buildUtcDateTime(formData.startDate, timeData.startTime);
    const endUtc = buildUtcDateTime(formData.endDate, timeData.endTime);
    const payload: BookingFormData = {
      ...formData,
      startDate: startUtc.toISOString(),
      endDate: endUtc.toISOString(),
    };

    const success = await onSubmit(payload);
    if (success) {
      
    }
  };

  useEffect(() => {
    if (currentUser && formData.startDate && formData.endDate) {
      fetchPriceFromBackend(formData.discountCode || "").catch(() => {
        // keep existing totals when live price refresh fails
      });
    }
  }, [
    formData.startDate,
    formData.endDate,
    formData.discountCode,
    timeData.startTime,
    timeData.endTime,
    currentUser,
    car.id,
  ]);

  const formatBookingDateTime = (dateStr: string): string => {
    const d = new Date(dateStr);
    const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const day = d.getUTCDate();
    const hours = String(d.getUTCHours()).padStart(2, "0");
    const minutes = String(d.getUTCMinutes()).padStart(2, "0");
    return `${month} ${day} at ${hours}:${minutes}`;
  };

  // Returns the first booking that overlaps with the currently selected range.
  const getConflictingBooking = (): { startDate: string; endDate: string } | null => {
    if (!formData.startDate || !formData.endDate || !timeData.startTime || !timeData.endTime) return null;
    const selectedStart = buildUtcDateTime(formData.startDate, timeData.startTime);
    const selectedEnd = buildUtcDateTime(formData.endDate, timeData.endTime);
    return (
      rawBookings.find((b) => {
        const bStart = new Date(b.startDate);
        const bEnd = new Date(b.endDate);
        return selectedStart < bEnd && selectedEnd > bStart;
      }) ?? null
    );
  };

  const conflictingBooking = getConflictingBooking();

  const selectedStartIso =
    formData.startDate && timeData.startTime
      ? buildUtcDateTime(formData.startDate, timeData.startTime).toISOString()
      : "";
  const selectedEndIso =
    formData.endDate && timeData.endTime
      ? buildUtcDateTime(formData.endDate, timeData.endTime).toISOString()
      : "";
  const days =
    selectedStartIso && selectedEndIso
      ? calculateRentalDuration(selectedStartIso, selectedEndIso)
      : 0;
  const totalPrice =
    selectedStartIso && selectedEndIso
      ? calculateTotalPrice(car.pricePerDay, selectedStartIso, selectedEndIso)
      : 0;

  return (
    <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-6">
      <div className="mb-6">
        <div className="flex flex-wrap items-baseline gap-2 mb-2">
          <span className="text-base text-gray-500 line-through">{formatPrice(Math.ceil(car.pricePerDay * 1.2))}</span>
          <span className="text-xl sm:text-2xl font-bold text-white">{formatPrice(car.pricePerDay)}</span>
          <span className="text-sm text-cruzo-lightgray">/ day</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Your trip
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Trip start *
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 border border-cruzo-gray rounded-lg p-2 relative bg-cruzo-gray">
                <DatePicker
                  selected={
                    formData.startDate
                      ? toPickerDateFromDateString(formData.startDate)
                      : searchData?.fromDate || null
                  }
                  onChange={(date) => {
                    if (date) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(
                        2,
                        "0"
                      );
                      const day = String(date.getDate()).padStart(2, "0");
                      handleInputChange("startDate", `${year}-${month}-${day}`);
                    } else {
                      handleInputChange("startDate", "");
                    }
                  }}
                  minDate={getUtcTodayPickerDate()}
                  excludeDateIntervals={bookedIntervals}
                  placeholderText="Add dates"
                  className="w-full bg-transparent focus:outline-none text-white"
                  dateFormat="MMM dd"
                />
                <Calendar className="absolute right-2 top-3 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
              </div>
              <div className="w-28 border border-cruzo-gray rounded-lg p-2 relative bg-cruzo-gray">
                <DatePicker
                  selected={timeData.startTime}
                  onChange={(time) => handleTimeChange("startTime", time)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="Time"
                  timeFormat="HH:mm"
                  dateFormat="HH:mm"
                  placeholderText="Time"
                  filterTime={(time) => filterPassedTime(time, formData.startDate)}
                  className="w-full bg-transparent focus:outline-none text-white"
                />
                <Clock className="absolute right-2 top-3 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
              </div>
            </div>
            {formErrors.startDate && (
              <p className="mt-1 text-sm text-red-400">
                {formErrors.startDate}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Trip end *
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 border border-cruzo-gray rounded-lg p-2 relative bg-cruzo-gray">
                <DatePicker
                  selected={
                    formData.endDate
                      ? toPickerDateFromDateString(formData.endDate)
                      : searchData?.untilDate || null
                  }
                  onChange={(date) => {
                    if (date) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(
                        2,
                        "0"
                      );
                      const day = String(date.getDate()).padStart(2, "0");
                      handleInputChange("endDate", `${year}-${month}-${day}`);
                    } else {
                      handleInputChange("endDate", "");
                    }
                  }}
                  minDate={
                    formData.startDate
                      ? toPickerDateFromDateString(formData.startDate)
                      : getUtcTodayPickerDate()
                  }
                  excludeDateIntervals={bookedIntervals}
                  placeholderText="Add dates"
                  className="w-full bg-transparent focus:outline-none text-white"
                  dateFormat="MMM dd"
                />
                <Calendar className="absolute right-2 top-3 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
              </div>
              <div className="w-28 border border-cruzo-gray rounded-lg p-2 relative bg-cruzo-gray">
                <DatePicker
                  selected={timeData.endTime}
                  onChange={(time) => handleTimeChange("endTime", time)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="Time"
                  timeFormat="HH:mm"
                  dateFormat="HH:mm"
                  placeholderText="Time"
                  filterTime={filterEndTime}
                  className="w-full bg-transparent focus:outline-none text-white"
                />
                <Clock className="absolute right-2 top-3 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
              </div>
            </div>
            {formErrors.endDate && (
              <p className="mt-1 text-sm text-red-400">{formErrors.endDate}</p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Pickup & return location
            </label>
            <div className="flex items-center space-x-2 border border-cruzo-gray rounded-lg p-3 bg-cruzo-gray">
              <MapPin className="w-4 h-4 text-cruzo-lightgray" />
              <span className="text-gray-300">{car.location}</span>
              <button
                type="button"
                title="Edit pickup location"
                aria-label="Edit pickup location"
                className="ml-auto p-1 hover:bg-cruzo-lightgray rounded"
              >
                <Edit3 className="w-4 h-4 text-cruzo-lightgray" />
              </button>
            </div>
          </div>

          {conflictingBooking && (
            <InlineAlert
              message={`This car isn't available from ${formatBookingDateTime(
                conflictingBooking.startDate
              )} to ${formatBookingDateTime(conflictingBooking.endDate)}.`}
              className="mb-4"
            />
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="renterName"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              Full Name *
            </label>
            <input
              type="text"
              id="renterName"
              value={formData.renterName}
              onChange={(e) => handleInputChange("renterName", e.target.value)}
              readOnly={!!currentUser}
              className={`w-full px-3 py-2 border rounded-lg bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                formErrors.renterName ? "border-red-500" : "border-cruzo-gray"
              }`}
              placeholder="Enter your full name"
            />
            {formErrors.renterName && (
              <p className="mt-1 text-sm text-red-400">
                {formErrors.renterName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="renterEmail"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              Email Address *
            </label>
            <input
              type="email"
              id="renterEmail"
              value={formData.renterEmail}
              onChange={(e) => handleInputChange("renterEmail", e.target.value)}
              readOnly={!!currentUser}
              className={`w-full px-3 py-2 border rounded-lg bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                formErrors.renterEmail ? "border-red-500" : "border-cruzo-gray"
              }`}
              placeholder="Enter your email address"
            />
            {formErrors.renterEmail && (
              <p className="mt-1 text-sm text-red-400">
                {formErrors.renterEmail}
              </p>
            )}
          </div>
        </div>

        {currentUser && totalPrice > 0 && (
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-300">
              <Tag className="w-3.5 h-3.5" />
              Discount code
            </label>
            {formData.discountCode && (
              <div className="mb-3">
                <div className="flex items-center justify-between bg-green-900/30 border border-green-700 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400 font-medium text-sm">{formData.discountCode}</span>
                    {validatedDiscount && validatedDiscount.discountPercent != null && !isNaN(validatedDiscount.discountPercent) && (
                      <span className="text-green-300 text-xs bg-green-900/50 px-2 py-0.5 rounded-full">
                        -{validatedDiscount.discountPercent}% off
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, discountCode: "" }));
                      setValidatedDiscount(null);
                      setFormErrors((prev) => ({ ...prev, discount: "" }));
                      fetchPriceFromBackend("").catch(() => {});
                    }}
                    aria-label={`Remove discount code ${formData.discountCode}`}
                    title={`Remove ${formData.discountCode}`}
                    className="ml-3 text-green-300 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={discountCodeInput}
                onChange={(e) => {
                  setDiscountCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                  if (formErrors.discount) {
                    setFormErrors((prev) => ({ ...prev, discount: "" }));
                  }
                }}
                maxLength={16}
                placeholder="Enter code (e.g. LONGTRIP5)"
                className="flex-1 px-4 py-2 border border-cruzo-gray rounded-lg bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleApplyDiscount}
                disabled={!discountCodeInput.trim() || discountApplying}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed whitespace-nowrap sm:w-auto w-full"
              >
                {discountApplying ? "..." : "Apply"}
              </button>
            </div>
            {formErrors.discount && (
              <p className="mt-1 text-sm text-red-400">{formErrors.discount}</p>
            )}

            {(() => {
              const usableCodes = availableDiscountCodes.filter(
                (c) => c.code !== formData.discountCode
              );
              if (!usableCodes.length) return null;
              return (
                <div className="mt-3">
                  <p className="text-xs text-cruzo-lightgray mb-2">Available discount codes</p>
                  <div className="space-y-2">
                    {usableCodes.map((dc) => (
                      <button
                        key={dc.code}
                        type="button"
                        disabled={discountApplying}
                        onClick={() => applyCode(dc.code)}
                        className="w-full flex items-center justify-between rounded-lg border border-cruzo-gray bg-cruzo-gray p-3 transition-colors hover:border-purple-500 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-cruzo-lightgray" />
                          <div className="flex flex-col items-start">
                            <span className="text-sm font-medium text-white">{dc.code}</span>
                            {dc.minBookingDays > 0 && (
                              <span className="text-[11px] text-cruzo-lightgray">
                                Min {dc.minBookingDays} days
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-green-400 bg-green-900/30 px-2 py-0.5 rounded-full font-medium">
                          -{dc.discountPercent}% off
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {(formData.startDate && formData.endDate && timeData.startTime && timeData.endTime) && (
          <div className="bg-cruzo-gray rounded-lg p-4">
            <h4 className="font-medium text-white mb-3">Booking Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-cruzo-lightgray">Daily rate:</span>
                <span className="text-white">{formatPrice(car.pricePerDay)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cruzo-lightgray">Duration:</span>
                <span className="text-white">
                  {backendPrice?.days || days} {(backendPrice?.days || days) === 1 ? "day" : "days"}
                </span>
              </div>
              {backendPrice?.discount && backendPrice.discount.amount != null && !isNaN(backendPrice.discount.amount) && backendPrice.discount.amount > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-cruzo-lightgray">Subtotal:</span>
                    <span className="text-white">{formatPrice(backendPrice.basePrice ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-green-400">
                    <span>
                      Discount
                      {backendPrice.discount.code
                        ? ` (${backendPrice.discount.code})`
                        : ""}
                      :
                    </span>
                    <span>-{formatPrice(backendPrice.discount.amount)}</span>
                  </div>
                </>
              )}
              <div className="border-t border-cruzo-gray pt-2 mt-2">
                <div className="flex justify-between font-semibold">
                  <span className="text-white">Total:</span>
                  <span className="text-purple-400">
                    {formatPrice(
                      backendPrice?.totalPrice != null && !isNaN(backendPrice.totalPrice)
                        ? backendPrice.totalPrice
                        : totalPrice || 0
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <InlineAlert message={error} />
        )}

        {!currentUser ? (
          <button
            type="button"
            onClick={() => onLoginRequired && onLoginRequired()}
            className="w-full py-4 px-6 rounded-lg font-semibold text-lg transition-colors bg-purple-600 text-white hover:bg-purple-700 flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            Log in to Book
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading || !car.available || !!conflictingBooking}
            className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-colors ${
              loading || !car.available || !!conflictingBooking
                ? "bg-gray-600 text-cruzo-lightgray cursor-not-allowed"
                : "bg-purple-600 text-white hover:bg-purple-700"
            }`}
          >
            {loading ? "Creating Booking..." : "Confirm Booking"}
          </button>
        )}

        <div className="mt-6">
          <h4 className="font-semibold text-white mb-2">
            Cancellation policy
          </h4>
          <p className="text-sm text-cruzo-lightgray">Free cancellation</p>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
