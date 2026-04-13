import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import type { Car, CarFilters } from "../types";
import { useCarRental } from "../hooks/useCarRental";
import CarCard from "../components/CarCard";
import Loading from "../components/Loading";
import heroBg from "../assets/hero-bg.jpg";
import { toDateInputValue } from "../utils";

const buildFilters = (location: string, fromDate: Date | null, untilDate: Date | null): CarFilters =>
  Object.fromEntries(
    Object.entries({
      location: location.trim(),
      startDate: fromDate ? toDateInputValue(fromDate) : "",
      endDate: untilDate ? toDateInputValue(untilDate) : "",
    }).filter(([, value]) => value)
  ) as CarFilters;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { cars, loading, errors, fetchCars } = useCarRental();
  const [selectedCity, setSelectedCity] = useState("All");
  const [allCities, setAllCities] = useState<string[]>([]);
  const [activeFilters, setActiveFilters] = useState<CarFilters>({});
  const [searchData, setSearchData] = useState({
    location: "",
    fromDate: null as Date | null,
    fromTime: null as Date | null,
    untilDate: null as Date | null,
    untilTime: null as Date | null,
  });

  
  const [locationCarouselIndex, setLocationCarouselIndex] = useState<
    Record<string, number>
  >({});
  const initialFetchDoneRef = useRef(false);

  
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!initialFetchDoneRef.current) {
      initialFetchDoneRef.current = true;
      fetchCars();
    }
  }, []);

  const handleFiltersChange = (filters: CarFilters) => {
    setActiveFilters(filters);
    fetchCars(filters);
  };

  const handleBookNow = (car: Car) => {
    navigate(`/book/${car.id}`, { state: { car } });
  };

  const handleViewDetails = (car: Car) => {
    navigate(`/cars/${car.id}`, {
      state: {
        car,
        searchData:
          searchData.fromDate || searchData.untilDate ? searchData : null,
      },
    });
  };

  
  const handlePrevious = (location: string) => {
    setLocationCarouselIndex((prev) => ({
      ...prev,
      [location]: Math.max((prev[location] || 0) - 4, 0),
    }));
  };

  const handleNext = (location: string, totalCars: number) => {
    const carsPerView = 4; 
    const maxIndex = Math.max(0, totalCars - carsPerView);
    setLocationCarouselIndex((prev) => ({
      ...prev,
      [location]: Math.min((prev[location] || 0) + 4, maxIndex),
    }));
  };

  const getVisibleCars = (locationCars: Car[], location: string) => {
    const startIndex = locationCarouselIndex[location] || 0;
    return locationCars.slice(startIndex, startIndex + 4);
  };

  const canGoPrevious = (location: string) => {
    return (locationCarouselIndex[location] || 0) > 0;
  };

  const canGoNext = (location: string, totalCars: number) => {
    const currentIndex = locationCarouselIndex[location] || 0;
    return currentIndex + 4 < totalCars;
  };

  const handleSearchInputChange = (
    field: string,
    value: string | Date | null
  ) => {
    setSearchData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    const trimmedLocation = searchData.location.trim();
    const matchedCity = allCities.find(
      (city) => city.toLowerCase() === trimmedLocation.toLowerCase()
    );
    setSelectedCity(matchedCity ?? "All");
    const filters = buildFilters(
      trimmedLocation,
      searchData.fromDate,
      searchData.untilDate
    );
    handleFiltersChange(filters);
  };

  const carList: Car[] = Array.isArray(cars) ? cars : [];

  
  useEffect(() => {
    if (Object.keys(activeFilters).length === 0) {
      const next = Array.from(
        new Set(carList.map((c) => c.location).filter(Boolean))
      ).sort();
      setAllCities(next);
    }
  }, [activeFilters, carList]);

  const cityList = allCities.length
    ? allCities
    : Array.from(
        new Set(carList.map((c) => c.location).filter(Boolean))
      ).sort();

  if (loading.cars && carList.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Loading size="lg" text="Loading available cars..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cruzo-black">
      <div className="relative py-16 flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="relative bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl overflow-hidden shadow-2xl">
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90"
              style={{
                backgroundImage: `url(${heroBg})`,
                filter: "brightness(0.7)",
              }}
            />

            <div className="relative z-10 text-center text-white py-12 sm:py-20 px-4 sm:px-8">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold mb-4">
                Skip the rental counter
              </h1>
              <p className="text-base sm:text-xl md:text-2xl mb-8 sm:mb-12">
                Rent any car, just about anywhere
              </p>

              {/* ── Mobile search: 2-row compact card ── */}
              {/* NOTE: no overflow-hidden — datepicker popup must not be clipped */}
              <div className="md:hidden bg-white shadow-2xl max-w-lg mx-auto rounded-2xl">
                {/* Row 1: City + Search button */}
                <div className="flex items-center border-b border-gray-100">
                  <input
                    type="text"
                    placeholder="Where to? City…"
                    value={searchData.location}
                    onChange={(e) => handleSearchInputChange("location", e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="flex-1 px-4 py-3.5 text-gray-800 placeholder-gray-400 focus:outline-none text-sm bg-transparent"
                  />
                  <button
                    onClick={handleSearch}
                    aria-label="Search cars"
                    title="Search cars"
                    className="bg-purple-600 hover:bg-purple-700 text-white m-2 p-2.5 rounded-full transition-colors shrink-0"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>
                {/* Row 2: From | Until side by side */}
                <div className="flex border-t border-gray-100">
                  <div className="flex-1 relative border-r border-gray-100">
                    <DatePicker
                      selected={searchData.fromDate}
                      onChange={(date) => handleSearchInputChange("fromDate", date)}
                      minDate={new Date()}
                      placeholderText="From"
                      popperPlacement="bottom-start"
                      popperProps={{ strategy: "fixed" }}
                      className="w-full px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer"
                      dateFormat="MMM dd"
                    />
                    <Calendar className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  <div className="flex-1 relative">
                    <DatePicker
                      selected={searchData.untilDate}
                      onChange={(date) => handleSearchInputChange("untilDate", date)}
                      minDate={searchData.fromDate || new Date()}
                      placeholderText="Until"
                      popperPlacement="bottom-end"
                      popperProps={{ strategy: "fixed" }}
                      className="w-full px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer"
                      dateFormat="MMM dd"
                    />
                    <Calendar className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* ── Desktop search: single-line pill ── */}
              <div className="hidden md:flex bg-white shadow-2xl max-w-6xl mx-auto px-6 py-4 rounded-full items-center gap-4">
                <div className="flex-1 w-full border-r border-gray-300 pr-4">
                  <label className="block text-xs text-gray-500 mb-1 text-left w-full pl-4">Where</label>
                  <input
                    type="text"
                    placeholder="City"
                    value={searchData.location}
                    onChange={(e) => handleSearchInputChange("location", e.target.value)}
                    className="w-full px-4 py-2 focus:outline-none focus:ring-0 focus:border-transparent border-none text-gray-800 placeholder-gray-500"
                  />
                </div>
                <div className="w-auto border-r border-gray-300 pr-4">
                  <div className="relative">
                    <label className="block text-xs text-gray-500 mb-1 text-left w-full pl-4">From</label>
                    <DatePicker
                      selected={searchData.fromDate}
                      onChange={(date) => handleSearchInputChange("fromDate", date)}
                      minDate={new Date()}
                      placeholderText="Add dates"
                      className="w-44 px-4 py-2 focus:outline-none text-gray-800 placeholder-gray-500 cursor-pointer bg-transparent"
                      dateFormat="MMM dd"
                    />
                    <Calendar className="absolute right-2 top-8 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
                  </div>
                </div>
                <div className="w-auto border-r border-gray-300 pr-4">
                  <div className="relative">
                    <label className="block text-xs text-gray-500 mb-1 text-left w-full pl-4">Until</label>
                    <DatePicker
                      selected={searchData.untilDate}
                      onChange={(date) => handleSearchInputChange("untilDate", date)}
                      minDate={searchData.fromDate || new Date()}
                      placeholderText="Add dates"
                      className="w-44 px-4 py-2 focus:outline-none text-gray-800 placeholder-gray-500 cursor-pointer bg-transparent"
                      dateFormat="MMM dd"
                    />
                    <Calendar className="absolute right-2 top-8 w-4 h-4 text-cruzo-lightgray pointer-events-none" />
                  </div>
                </div>
                <button
                  onClick={handleSearch}
                  aria-label="Search cars"
                  title="Search cars"
                  className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full transition-colors flex items-center justify-center"
                >
                  <Search className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {cityList.length > 0 && (
        <div className="bg-cruzo-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-3 py-4 justify-center">
              <button
                onClick={() => {
                  setSelectedCity("All");
                  setSearchData((prev) => ({
                    ...prev,
                    location: "",
                  }));
                  handleFiltersChange(
                    buildFilters("", searchData.fromDate, searchData.untilDate)
                  );
                }}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  selectedCity === "All"
                    ? "bg-purple-600 text-white"
                    : "text-gray-300 hover:text-white border border-cruzo-gray"
                }`}
              >
                All
              </button>
              {cityList.map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    setSelectedCity(city);
                    setSearchData((prev) => ({ ...prev, location: city }));
                    handleFiltersChange(
                      buildFilters(city, searchData.fromDate, searchData.untilDate)
                    );
                  }}
                  className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    selectedCity === city
                      ? "bg-purple-600 text-white"
                      : "text-gray-300 hover:text-white border border-cruzo-gray"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-cruzo-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {!errors.cars && (
            <>
              {carList.length > 0 ? (
                Object.entries(
                  carList.reduce((acc, car) => {
                    const location = car.location || "Unknown";
                    if (!acc[location]) {
                      acc[location] = [];
                    }
                    acc[location].push(car);
                    return acc;
                  }, {} as Record<string, Car[]>)
                )
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([location, locationCars]) => {
                  locationCars.sort((a, b) =>
                    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                  );
                  const visibleCars = getVisibleCars(locationCars, location);
                  const showNavigation = locationCars.length > 4;

                  return (
                    <div key={location} className="mb-12">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-white">
                          Car rentals in {location}
                        </h2>
                        <div className="flex items-center gap-3 sm:gap-4">
                          <span className="text-sm text-cruzo-lightgray">
                            {locationCars.length} car
                            {locationCars.length !== 1 ? "s" : ""} available
                          </span>

                          {showNavigation && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handlePrevious(location)}
                                disabled={!canGoPrevious(location)}
                                aria-label={`Show previous cars in ${location}`}
                                title={`Show previous cars in ${location}`}
                                className={`p-2 rounded-lg border transition-all duration-200 ${
                                  canGoPrevious(location)
                                    ? "border-cruzo-gray hover:border-gray-500 hover:bg-cruzo-dark text-gray-300"
                                    : "border-cruzo-gray text-gray-600 cursor-not-allowed"
                                }`}
                              >
                                <ChevronLeft className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() =>
                                  handleNext(location, locationCars.length)
                                }
                                disabled={
                                  !canGoNext(location, locationCars.length)
                                }
                                aria-label={`Show next cars in ${location}`}
                                title={`Show next cars in ${location}`}
                                className={`p-2 rounded-lg border transition-all duration-200 ${
                                  canGoNext(location, locationCars.length)
                                    ? "border-cruzo-gray hover:border-gray-500 hover:bg-cruzo-dark text-gray-300"
                                    : "border-cruzo-gray text-gray-600 cursor-not-allowed"
                                }`}
                              >
                                <ChevronRight className="w-5 h-5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="relative">
                        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                          {visibleCars.map((car, index) => (
                            <div
                              key={car.id}
                              className={`w-full animate-fadeInUp stagger-${
                                (index % 6) + 1
                              }`}
                            >
                              <CarCard
                                car={car}
                                onBookNow={handleBookNow}
                                onViewDetails={handleViewDetails}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : !loading.cars ? (

                <div className="text-center py-12">
                  <div className="text-gray-500 mb-4">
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
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">
                    No cars found
                  </h3>
                  {Object.keys(activeFilters).length > 0 ? (
                    <>
                      <p className="text-cruzo-lightgray mb-4">
                        Try adjusting your search filters or check back later for
                        new listings.
                      </p>
                      <button
                        onClick={() => {
                          setSelectedCity("All");
                          setSearchData({
                            location: "",
                            fromDate: null,
                            fromTime: null,
                            untilDate: null,
                            untilTime: null,
                          });
                          handleFiltersChange({});
                        }}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Show All Cars
                      </button>
                    </>
                  ) : (
                    <p className="text-cruzo-lightgray">
                      Check back later for new listings.
                    </p>
                  )}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
