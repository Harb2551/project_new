package com.cruzo.util;

import com.cruzo.entity.*;
import com.cruzo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

@Component
@Profile("!test")
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private CarRepository carRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private WishlistRepository wishlistRepository;
    @Autowired private DiscountCodeRepository discountCodeRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        seedDatabase();
    }

    @SuppressWarnings("unchecked")
    private void seedDatabase() {
        System.out.println("Creating users...");
        String hashedPassword = passwordEncoder.encode("Password@123");

        User user1 = userRepository.save(User.builder().email("charlie@hackerrank.com").password(hashedPassword).name("Charlie Morgan").build());
        User user2 = userRepository.save(User.builder().email("rowan@hackerrank.com").password(hashedPassword).name("Rowan Riley").build());
        User user3 = userRepository.save(User.builder().email("sam@hackerrank.com").password(hashedPassword).name("Sam Taylor").build());
        User user4 = userRepository.save(User.builder().email("alex@hackerrank.com").password(hashedPassword).name("Alex Carter").build());
        userRepository.save(User.builder().email("jamie@hackerrank.com").password(hashedPassword).name("Jamie Brooks").build());

        System.out.println("Creating cars...");
        Map<String, User> ownerMap = Map.of("user1", user1, "user2", user2, "user3", user3, "user4", user4);
        List<Map<String, Object>> carsData = getCarsData();
        for (Map<String, Object> carData : carsData) {
            String ownerKey = (String) carData.get("ownerKey");
            User owner = ownerMap.get(ownerKey);
            carRepository.save(Car.builder()
                    .owner(owner)
                    .title((String) carData.get("title"))
                    .description((String) carData.get("description"))
                    .pricePerDay(new BigDecimal(carData.get("pricePerDay").toString()))
                    .location((String) carData.get("location"))
                    .year((Integer) carData.get("year"))
                    .make((String) carData.get("make"))
                    .model((String) carData.get("model"))
                    .edition((String) carData.get("edition"))
                    .images((List<String>) carData.get("images"))
                    .features((Map<String, Object>) carData.get("features"))
                    .rating((Map<String, Object>) carData.get("rating"))
                    .hostInfo((Map<String, Object>) carData.get("hostInfo"))
                    .available((Boolean) carData.get("available"))
                    .build());
        }

        System.out.println("Creating bookings and reviews...");
        List<User> bookingUsers = List.of(user1, user2, user3);
        List<Car> cars = carRepository.findAll().stream()
                .sorted(Comparator.comparing(Car::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Car::getId))
                .collect(Collectors.toList());

        List<Car> selectedCars = pickSeedCarsByCity(cars, user4.getId());

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC).withHour(0).withMinute(0).withSecond(0).withNano(0);
        int[] pickupHours = {8, 9, 10, 11, 12, 14, 15, 16};
        Set<Long> completedBookingUserIds = new HashSet<>();

        String[] reviewComments = {
                "Car was clean and exactly as listed. Smooth pickup and return.",
                "Great drive quality and very responsive host communication.",
                "Comfortable ride for city trips. Would book again.",
                "Vehicle condition was excellent and booking process was seamless.",
                "Reliable car, accurate listing, and easy handover."
        };

        int[] ratingPool = {5, 4, 3, 5, 4, 5, 3, 4, 5, 4, 3, 5, 5, 4, 4, 3, 5, 4, 5, 3};
        Set<String> seededReviewPairs = new HashSet<>();

        for (int idx = 0; idx < selectedCars.size(); idx++) {
            Car car = selectedCars.get(idx);
            List<User> eligibleRenters = bookingUsers.stream()
                    .filter(u -> !u.getId().equals(car.getOwner().getId()))
                    .collect(Collectors.toList());
            if (eligibleRenters.isEmpty()) continue;

            int start = idx % eligibleRenters.size();
            List<User> rotated = new ArrayList<>();
            for (int i = start; i < eligibleRenters.size(); i++) rotated.add(eligibleRenters.get(i));
            for (int i = 0; i < start; i++) rotated.add(eligibleRenters.get(i));

            Set<Long> seen = new LinkedHashSet<>();
            List<User> uniqueRotated = new ArrayList<>();
            for (User u : rotated) {
                if (!seen.contains(u.getId())) {
                    seen.add(u.getId());
                    uniqueRotated.add(u);
                }
            }

            int numRenters = (idx % 3 == 0) ? 1 : 2;
            List<User> chosenRenters = uniqueRotated.subList(0, Math.min(numRenters, uniqueRotated.size()));

            for (int ridx = 0; ridx < chosenRenters.size(); ridx++) {
                User renter = chosenRenters.get(ridx);
                String pair = car.getId() + "_" + renter.getId();
                if (seededReviewPairs.contains(pair)) continue;

                int tripDays = 2 + ((idx + ridx) % 3);
                int pickupHour = pickupHours[(idx + ridx) % pickupHours.length];

                LocalDateTime tripEnd;
                if (ridx == 0) {
                    tripEnd = now.minusDays(6 + idx);
                } else {
                    int renter0TripDays = 2 + (idx % 3);
                    tripEnd = now.minusDays(6 + idx + renter0TripDays + 2);
                }
                tripEnd = tripEnd.withHour(pickupHour).withMinute(0);
                LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(pickupHour).withMinute(0);
                BigDecimal totalPrice = car.getPricePerDay().multiply(new BigDecimal(tripDays));

                bookingRepository.save(Booking.builder()
                        .car(car).carTitle(car.getTitle()).carPricePerDay(car.getPricePerDay())
                        .user(renter).renterName(renter.getName()).renterEmail(renter.getEmail())
                        .startDate(tripStart).endDate(tripEnd)
                        .totalPrice(totalPrice).originalPrice(totalPrice)
                        .discountCodes(new ArrayList<>()).status("confirmed")
                        .build());
                completedBookingUserIds.add(renter.getId());

                if (!reviewRepository.existsByCarAndUser(car, renter)) {
                    reviewRepository.save(Review.builder()
                            .car(car).user(renter)
                            .rating(ratingPool[(idx * 3 + ridx) % ratingPool.length])
                            .comment(reviewComments[(idx + ridx) % reviewComments.length])
                            .build());
                    seededReviewPairs.add(pair);
                }
            }
        }

        List<User> usersMissingBooking = bookingUsers.stream()
                .filter(u -> !completedBookingUserIds.contains(u.getId()))
                .collect(Collectors.toList());

        for (int midx = 0; midx < usersMissingBooking.size(); midx++) {
            User user = usersMissingBooking.get(midx);
            List<Car> candidateCars = cars.stream()
                    .filter(c -> !c.getOwner().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            if (candidateCars.isEmpty()) continue;

            Car car = candidateCars.get(midx % candidateCars.size());
            int tripDays = 3 + (midx % 2);
            int pickupHour = pickupHours[(midx + 2) % pickupHours.length];
            LocalDateTime tripEnd = now.minusDays(3 + midx).withHour(pickupHour).withMinute(0);
            LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(pickupHour).withMinute(0);
            BigDecimal totalPrice = car.getPricePerDay().multiply(new BigDecimal(tripDays));

            bookingRepository.save(Booking.builder()
                    .car(car).carTitle(car.getTitle()).carPricePerDay(car.getPricePerDay())
                    .user(user).renterName(user.getName()).renterEmail(user.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
            completedBookingUserIds.add(user.getId());

            if (!reviewRepository.existsByCarAndUser(car, user)) {
                reviewRepository.save(Review.builder()
                        .car(car).user(user)
                        .rating(ratingPool[(midx * 7 + 3) % ratingPool.length])
                        .comment(reviewComments[midx % reviewComments.length])
                        .build());
                seededReviewPairs.add(car.getId() + "_" + user.getId());
            }
        }

        System.out.println("Creating completed booking without review for Rowan...");
        User pendingReviewUser = user2;
        List<Car> pendingCandidates = cars.stream()
                .filter(c -> !c.getOwner().getId().equals(pendingReviewUser.getId())
                        && !reviewRepository.existsByCarAndUser(c, pendingReviewUser))
                .collect(Collectors.toList());
        if (!pendingCandidates.isEmpty()) {
            Car pendingCar = pendingCandidates.get(0);
            int tripDays = 3;
            LocalDateTime tripEnd = now.minusDays(1).withHour(10).withMinute(0);
            LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(10).withMinute(0);
            BigDecimal totalPrice = pendingCar.getPricePerDay().multiply(new BigDecimal(tripDays));

            bookingRepository.save(Booking.builder()
                    .car(pendingCar).carTitle(pendingCar.getTitle()).carPricePerDay(pendingCar.getPricePerDay())
                    .user(pendingReviewUser).renterName(pendingReviewUser.getName()).renterEmail(pendingReviewUser.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        System.out.println("Creating Alex-specific data...");
        User alex = user4;

        List<Car> edinburghCarsNotAlex = cars.stream().filter(c -> "Edinburgh".equals(c.getLocation()) && !c.getOwner().getId().equals(alex.getId())).collect(Collectors.toList());
        List<Car> nyCarsNotAlex = cars.stream().filter(c -> "New York".equals(c.getLocation()) && !c.getOwner().getId().equals(alex.getId())).collect(Collectors.toList());
        List<Car> sfCarsNotAlex = cars.stream().filter(c -> "San Francisco".equals(c.getLocation()) && !c.getOwner().getId().equals(alex.getId())).collect(Collectors.toList());

        for (int offset = 0; offset < Math.min(2, edinburghCarsNotAlex.size()); offset++) {
            Car ecar = edinburghCarsNotAlex.get(offset);
            int tripDays = 3;
            LocalDateTime tripEnd = now.minusDays(20 + offset * 5).withHour(10).withMinute(0);
            LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(10).withMinute(0);
            BigDecimal totalPrice = ecar.getPricePerDay().multiply(new BigDecimal(tripDays));
            bookingRepository.save(Booking.builder()
                    .car(ecar).carTitle(ecar.getTitle()).carPricePerDay(ecar.getPricePerDay())
                    .user(alex).renterName(alex.getName()).renterEmail(alex.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        for (int offset = 0; offset < Math.min(2, nyCarsNotAlex.size()); offset++) {
            Car nyBooked = nyCarsNotAlex.get(offset);
            int tripDays = 3 + offset;
            LocalDateTime tripEnd = now.minusDays(28 + offset * 6).withHour(14).withMinute(0);
            LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(14).withMinute(0);
            BigDecimal totalPrice = nyBooked.getPricePerDay().multiply(new BigDecimal(tripDays));
            bookingRepository.save(Booking.builder()
                    .car(nyBooked).carTitle(nyBooked.getTitle()).carPricePerDay(nyBooked.getPricePerDay())
                    .user(alex).renterName(alex.getName()).renterEmail(alex.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        if (!sfCarsNotAlex.isEmpty()) {
            Car sfBooked = sfCarsNotAlex.get(0);
            int tripDays = 3;
            LocalDateTime tripEnd = now.minusDays(30).withHour(11).withMinute(0);
            LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(11).withMinute(0);
            BigDecimal totalPrice = sfBooked.getPricePerDay().multiply(new BigDecimal(tripDays));
            bookingRepository.save(Booking.builder()
                    .car(sfBooked).carTitle(sfBooked.getTitle()).carPricePerDay(sfBooked.getPricePerDay())
                    .user(alex).renterName(alex.getName()).renterEmail(alex.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        System.out.println("Creating bookings + reviews on Alex's cars...");
        List<Car> alexCars = carRepository.findByOwner(alex).stream()
                .sorted(Comparator.comparing(Car::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Car::getId))
                .collect(Collectors.toList());

        if (alexCars.size() >= 4) {
            Object[][] alexCarRenters = {
                    {alexCars.get(0), user1, 3, 12},
                    {alexCars.get(1), user3, 2, 15},
                    {alexCars.get(2), user2, 4, 18},
                    {alexCars.get(3), user1, 3, 22}
            };
            for (Object[] entry : alexCarRenters) {
                Car acar = (Car) entry[0];
                User renter = (User) entry[1];
                int tripDays = (int) entry[2];
                int daysAgo = (int) entry[3];
                LocalDateTime tripEnd = now.minusDays(daysAgo).withHour(11).withMinute(0);
                LocalDateTime tripStart = tripEnd.minusDays(tripDays).withHour(11).withMinute(0);
                BigDecimal totalPrice = acar.getPricePerDay().multiply(new BigDecimal(tripDays));
                bookingRepository.save(Booking.builder()
                        .car(acar).carTitle(acar.getTitle()).carPricePerDay(acar.getPricePerDay())
                        .user(renter).renterName(renter.getName()).renterEmail(renter.getEmail())
                        .startDate(tripStart).endDate(tripEnd)
                        .totalPrice(totalPrice).originalPrice(totalPrice)
                        .discountCodes(new ArrayList<>()).status("confirmed")
                        .build());
                if (!reviewRepository.existsByCarAndUser(acar, renter)) {
                    reviewRepository.save(Review.builder()
                            .car(acar).user(renter)
                            .rating(ratingPool[(daysAgo * 3 + 1) % ratingPool.length])
                            .comment(reviewComments[daysAgo % reviewComments.length])
                            .build());
                }
            }
        }

        List<Car> upcomingEdinCandidates = edinburghCarsNotAlex.stream()
                .skip(2)
                .filter(c -> !bookingRepository.existsByUserAndStatus(alex, "confirmed") ||
                        bookingRepository.findByUserAndCarIdOrderByCreatedAtDesc(alex, c.getId()).isEmpty())
                .collect(Collectors.toList());
        if (!upcomingEdinCandidates.isEmpty()) {
            Car ucar = upcomingEdinCandidates.get(0);
            LocalDateTime tripStart = now.plusDays(3).withHour(9).withMinute(0);
            LocalDateTime tripEnd = tripStart.plusDays(3).withHour(9).withMinute(0);
            BigDecimal totalPrice = ucar.getPricePerDay().multiply(new BigDecimal("3"));
            bookingRepository.save(Booking.builder()
                    .car(ucar).carTitle(ucar.getTitle()).carPricePerDay(ucar.getPricePerDay())
                    .user(alex).renterName(alex.getName()).renterEmail(alex.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        if (!edinburghCarsNotAlex.isEmpty()) {
            wishlistRepository.save(Wishlist.builder().user(alex).car(edinburghCarsNotAlex.get(0)).build());
        }
        if (nyCarsNotAlex.size() > 1) {
            wishlistRepository.save(Wishlist.builder().user(alex).car(nyCarsNotAlex.get(1)).build());
        }

        System.out.println("Creating upcoming bookings...");
        Map<String, List<Car>> grouped = groupCarsByCity(cars);
        Object[][] upcomingSpecs = {
                {"Edinburgh", user1, 1, 3},
                {"New York", user2, 1, 3},
                {"New York", user3, 2, 3},
                {"San Francisco", user1, 1, 3},
                {"San Francisco", user3, 2, 3}
        };
        for (Object[] spec : upcomingSpecs) {
            String city = (String) spec[0];
            User renter = (User) spec[1];
            int startOffset = (int) spec[2];
            int tripDays = (int) spec[3];
            List<Car> cityCars = grouped.getOrDefault(city, List.of());
            List<Car> candidates = cityCars.stream()
                    .filter(c -> !c.getOwner().getId().equals(renter.getId())
                            && !c.getOwner().getId().equals(alex.getId())
                            && bookingRepository.findByCarIdAndStatus(c.getId(), "confirmed").stream()
                            .noneMatch(b -> b.getEndDate().isAfter(now)))
                    .collect(Collectors.toList());
            if (candidates.isEmpty()) continue;
            Car car = candidates.get(0);
            int pickupHour = pickupHours[startOffset % pickupHours.length];
            LocalDateTime tripStart = now.plusDays(startOffset).withHour(pickupHour).withMinute(0);
            LocalDateTime tripEnd = tripStart.plusDays(tripDays).withHour(pickupHour).withMinute(0);
            BigDecimal totalPrice = car.getPricePerDay().multiply(new BigDecimal(tripDays));
            bookingRepository.save(Booking.builder()
                    .car(car).carTitle(car.getTitle()).carPricePerDay(car.getPricePerDay())
                    .user(renter).renterName(renter.getName()).renterEmail(renter.getEmail())
                    .startDate(tripStart).endDate(tripEnd)
                    .totalPrice(totalPrice).originalPrice(totalPrice)
                    .discountCodes(new ArrayList<>()).status("confirmed")
                    .build());
        }

        System.out.println("Updating car ratings and host info...");
        for (Car car : carRepository.findAll()) {
            Double avgRating = reviewRepository.findAverageRatingByCar(car);
            double avg = avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0;
            long totalReviews = reviewRepository.countByCar(car);
            long totalTrips = bookingRepository.countByCarAndStatus(car, "confirmed");
            Map<String, Object> ratingMap = new HashMap<>(car.getRating() != null ? car.getRating() : new HashMap<>());
            ratingMap.put("average", avg);
            ratingMap.put("totalReviews", (int) totalReviews);
            ratingMap.put("totalTrips", (int) totalTrips);
            car.setRating(ratingMap);
            carRepository.save(car);
        }

        for (User owner : List.of(user1, user2, user3, user4)) {
            long ownerTripCount = bookingRepository.findByCarOwnerAndStatus(owner, "confirmed").size();
            Double hostAvg = reviewRepository.findAverageRatingByCarOwner(owner);
            double hostRating = hostAvg != null ? Math.round(hostAvg * 10.0) / 10.0 : 0.0;
            for (Car car : carRepository.findByOwner(owner)) {
                Map<String, Object> hostPayload = new LinkedHashMap<>();
                hostPayload.put("name", owner.getName().split(" ")[0]);
                hostPayload.put("joinDate", formatJoinDate(owner.getCreatedAt()));
                hostPayload.put("totalTrips", (int) ownerTripCount);
                boolean isAllStarHost = car.getHostInfo() != null && Boolean.TRUE.equals(car.getHostInfo().get("isAllStarHost"));
                hostPayload.put("isAllStarHost", isAllStarHost);
                hostPayload.put("hostRating", hostRating);
                car.setHostInfo(hostPayload);
                carRepository.save(car);
            }
        }

        System.out.println("Creating discount codes...");
        LocalDateTime expiredDate = LocalDateTime.now(ZoneOffset.UTC).minusDays(30);

        discountCodeRepository.save(DiscountCode.builder()
                .code("SAVE50").discountPercent(new BigDecimal("50.00"))
                .maxUses(100).currentUses(0).maxUsesPerUser(1)
                .expiryDate(null).isActive(true).build());
        discountCodeRepository.save(DiscountCode.builder()
                .code("FIRSTDRIVE").discountPercent(new BigDecimal("15.00"))
                .maxUses(0).currentUses(0).maxUsesPerUser(1)
                .expiryDate(null).isActive(true).build());
        discountCodeRepository.save(DiscountCode.builder()
                .code("SPRINGGETAWAY").discountPercent(new BigDecimal("25.00"))
                .maxUses(0).currentUses(0).maxUsesPerUser(0).minBookingDays(0)
                .expiryDate(expiredDate).isActive(true).build());
        discountCodeRepository.save(DiscountCode.builder()
                .code("LONGTRIP5").discountPercent(new BigDecimal("20.00"))
                .maxUses(0).currentUses(0).maxUsesPerUser(0).minBookingDays(5)
                .expiryDate(null).isActive(true).build());

        System.out.println("Creating wishlist items...");
        List<Car> allCars = carRepository.findAll().stream()
                .sorted(Comparator.comparing(Car::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Car::getId))
                .collect(Collectors.toList());
        for (User renter : List.of(user1, user2, user3)) {
            List<Car> othersCars = allCars.stream()
                    .filter(c -> !c.getOwner().getId().equals(renter.getId()))
                    .collect(Collectors.toList());
            for (Car car : othersCars.subList(0, Math.min(3, othersCars.size()))) {
                if (!wishlistRepository.existsByUserAndCarId(renter, car.getId())) {
                    wishlistRepository.save(Wishlist.builder().user(renter).car(car).build());
                }
            }
        }

        System.out.println("Database seeded successfully!");
    }

    private String formatJoinDate(LocalDateTime dt) {
        if (dt == null) return "Jan 2023";
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        return months[dt.getMonthValue() - 1] + " " + dt.getYear();
    }

    private Map<String, List<Car>> groupCarsByCity(List<Car> cars) {
        Map<String, List<Car>> grouped = new LinkedHashMap<>();
        for (Car car : cars) {
            grouped.computeIfAbsent(car.getLocation(), k -> new ArrayList<>()).add(car);
        }
        return grouped;
    }

    private List<Car> pickSeedCarsByCity(List<Car> cars, Long excludeOwnerId) {
        Map<String, List<Car>> grouped = groupCarsByCity(cars);
        List<Car> selected = new ArrayList<>();
        for (List<Car> cityCars : grouped.values()) {
            List<Car> eligible = excludeOwnerId != null
                    ? cityCars.stream().filter(c -> !c.getOwner().getId().equals(excludeOwnerId)).collect(Collectors.toList())
                    : new ArrayList<>(cityCars);
            int take = eligible.size() >= 6 ? 4 : eligible.size() >= 4 ? 3 : Math.min(2, eligible.size());
            List<Car> front = new ArrayList<>(eligible.subList(0, Math.min(take, eligible.size())));
            Set<Long> seenOwners = front.stream().map(c -> c.getOwner().getId()).collect(Collectors.toSet());
            for (int i = take; i < eligible.size(); i++) {
                Car c = eligible.get(i);
                if (!seenOwners.contains(c.getOwner().getId())) {
                    front.add(c);
                    seenOwners.add(c.getOwner().getId());
                }
            }
            selected.addAll(front);
        }
        return selected;
    }

    private List<Map<String, Object>> getCarsData() {
        List<Map<String, Object>> data = new ArrayList<>();

        data.add(carEntry("user1", "Toyota C-HR", "Compact crossover with hybrid technology and modern design", 56, "Edinburgh", 2017, "Toyota", "C-HR", "XLE",
                List.of("/assets/toyota_c-hr_2017/toyota_c-hr_2017_01.jpg", "/assets/toyota_c-hr_2017/toyota_c-hr_2017_02.jpg", "/assets/toyota_c-hr_2017/toyota_c-hr_2017_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Hybrid", "safety", List.of("Adaptive cruise control", "Backup camera", "Lane departure warning"), "connectivity", List.of("AUX input", "Bluetooth", "USB charger", "USB input")),
                Map.of("average", 5.0, "totalTrips", 15), orderedMap("name", "Charlie", "joinDate", "Jan 2023", "totalTrips", 103, "isAllStarHost", false)));
        data.add(carEntry("user1", "Honda Civic", "Comfortable and fuel-efficient sedan perfect for city driving", 45, "New York", 2022, "Honda", "Civic", "EX",
                List.of("/assets/honda_civic_2022/honda_civic_2022_01.jpg", "/assets/honda_civic_2022/honda_civic_2022_02.jpg", "/assets/honda_civic_2022/honda_civic_2022_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Backup camera", "Forward collision warning"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay", "Android Auto")),
                Map.of("average", 4.8, "totalTrips", 23), orderedMap("name", "Charlie", "joinDate", "Jan 2023", "totalTrips", 103, "isAllStarHost", false)));
        data.add(carEntry("user1", "Audi A4", "Premium sedan with advanced technology and elegant design", 75, "Edinburgh", 2023, "Audi", "A4", "Premium Plus",
                List.of("/assets/audi_a4_2023/audi_a4_2023_01.jpg", "/assets/audi_a4_2023/audi_a4_2023_02.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Adaptive cruise control", "Backup camera", "Lane departure warning"), "connectivity", List.of("Bluetooth", "USB charger", "Audi MMI", "Wireless charging")),
                Map.of("average", 4.8, "totalTrips", 18), orderedMap("name", "Charlie", "joinDate", "Jan 2023", "totalTrips", 103, "isAllStarHost", false)));
        data.add(carEntry("user1", "Hyundai Kona", "Compact SUV with smart features and sporty look", 52, "San Francisco", 2020, "Hyundai", "Kona", "SEL",
                List.of("/assets/hyundai_kona_2020/hyundai_kona_2020_01.jpg", "/assets/hyundai_kona_2020/hyundai_kona_2020_02.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Blind spot monitoring", "Lane keeping assist"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.5, "totalTrips", 10), orderedMap("name", "Charlie", "joinDate", "Jan 2023", "totalTrips", 103, "isAllStarHost", false)));

        data.add(carEntry("user4", "Toyota Camry", "Spacious sedan with hybrid option and superior comfort", 60, "New York", 2021, "Toyota", "Camry", "LE",
                List.of("/assets/toyota_camry_2021/toyota_camry_2021_01.jpg", "/assets/toyota_camry_2021/toyota_camry_2021_02.jpg", "/assets/toyota_camry_2021/toyota_camry_2021_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Hybrid", "safety", List.of("Lane departure alert", "Backup camera", "Adaptive cruise control"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay", "Android Auto")),
                Map.of("average", 4.6, "totalTrips", 13), orderedMap("name", "Alex", "joinDate", "Jan 2023", "totalTrips", 0, "isAllStarHost", false)));
        data.add(carEntry("user4", "Lexus ES", "Premium sedan with hybrid power and luxury features", 92, "San Francisco", 2022, "Lexus", "ES", "Luxury",
                List.of("/assets/lexus_es_2022/lexus_es_2022_01.jpg", "/assets/lexus_es_2022/lexus_es_2022_02.jpg", "/assets/lexus_es_2022/lexus_es_2022_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Hybrid", "safety", List.of("Pre-collision system", "Lane tracing assist"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.8, "totalTrips", 10), orderedMap("name", "Alex", "joinDate", "Jan 2023", "totalTrips", 0, "isAllStarHost", false)));

        data.add(carEntry("user2", "BMW X5", "Luxury SUV with premium features and spacious interior", 120, "Edinburgh", 2023, "BMW", "X5", "xDrive40i",
                List.of("/assets/bmw_x5_2023/bmw_x5_2023_01.jpg", "/assets/bmw_x5_2023/bmw_x5_2023_02.jpg", "/assets/bmw_x5_2023/bmw_x5_2023_04.jpg"),
                orderedMap("seats", 7, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Adaptive cruise control", "Backup camera", "Blind spot monitoring", "Lane keeping assist"), "connectivity", List.of("Bluetooth", "USB charger", "Wireless charging", "BMW iDrive")),
                Map.of("average", 4.9, "totalTrips", 8), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Tesla Model 3", "Electric sedan with autopilot and premium interior", 95, "Edinburgh", 2023, "Tesla", "Model 3", "Long Range",
                List.of("/assets/tesla_model_3_2023/tesla_model_3_2023_01.jpg", "/assets/tesla_model_3_2023/tesla_model_3_2023_02.jpg", "/assets/tesla_model_3_2023/tesla_model_3_2023_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Electric", "safety", List.of("Autopilot", "Backup camera", "Forward collision warning", "Lane keeping assist"), "connectivity", List.of("Bluetooth", "USB charger", "Tesla infotainment", "Over-the-air updates")),
                Map.of("average", 4.9, "totalTrips", 6), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Ford Mustang", "Sports car with powerful engine and iconic design", 85, "Edinburgh", 2022, "Ford", "Mustang", "GT Premium",
                List.of("/assets/ford_mustang_2022/ford_mustang_2022_01.jpg", "/assets/ford_mustang_2022/ford_mustang_2022_02.jpg", "/assets/ford_mustang_2022/ford_mustang_2022_03.jpg"),
                orderedMap("seats", 4, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Backup camera", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger", "SYNC 3")),
                Map.of("average", 4.7, "totalTrips", 12), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Mercedes-Benz E-Class", "Luxury sedan with elegant styling and advanced tech", 105, "San Francisco", 2021, "Mercedes-Benz", "E-Class", "E 350",
                List.of("/assets/mercedes-benz_e-class_2021/mercedes-benz_e-class_2021_01.jpg", "/assets/mercedes-benz_e-class_2021/mercedes-benz_e-class_2021_02.jpg", "/assets/mercedes-benz_e-class_2021/mercedes-benz_e-class_2021_04.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Collision prevention assist", "Backup camera", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay", "Android Auto")),
                Map.of("average", 4.9, "totalTrips", 18), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Nissan Altima", "Midsize sedan with modern tech and comfortable ride", 53, "New York", 2021, "Nissan", "Altima", "SV",
                List.of("/assets/nissan_altima_2021/nissan_altima_2021_01.jpg", "/assets/nissan_altima_2021/nissan_altima_2021_02.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Rear automatic braking", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger")),
                Map.of("average", 4.7, "totalTrips", 17), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Volkswagen Golf", "Fun hatchback with turbo engine and versatile features", 42, "San Francisco", 2019, "Volkswagen", "Golf", "SE",
                List.of("/assets/volkswagen_golf_2019/volkswagen_golf_2019_01.jpg", "/assets/volkswagen_golf_2019/volkswagen_golf_2019_02.jpg", "/assets/volkswagen_golf_2019/volkswagen_golf_2019_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Rear traffic alert", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger")),
                Map.of("average", 4.4, "totalTrips", 11), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Jeep Wrangler", "Rugged SUV perfect for adventure and off-roading", 73, "San Francisco", 2018, "Jeep", "Wrangler", "Sport S",
                List.of("/assets/jeep_wrangler_2018/jeep_wrangler_2018_02.jpg", "/assets/jeep_wrangler_2018/jeep_wrangler_2018_03.jpg", "/assets/jeep_wrangler_2018/jeep_wrangler_2018_04.jpg"),
                orderedMap("seats", 4, "transmission", "Manual", "fuelType", "Petrol", "safety", List.of("Hill start assist", "ParkView rear backup camera"), "connectivity", List.of("Bluetooth", "USB charger")),
                Map.of("average", 4.5, "totalTrips", 8), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));
        data.add(carEntry("user2", "Subaru Outback", "All-wheel-drive crossover for adventure seekers", 65, "New York", 2022, "Subaru", "Outback", "Premium",
                List.of("/assets/subaru_outback_2022/subaru_outback_2022_01.jpg", "/assets/subaru_outback_2022/subaru_outback_2022_02.jpg", "/assets/subaru_outback_2022/subaru_outback_2022_04.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("EyeSight driver assist", "Lane centering"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.6, "totalTrips", 11), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));

        data.add(carEntry("user4", "Mazda CX-5", "Crossover SUV combining premium feel and utility", 54, "New York", 2022, "Mazda", "CX-5", "Touring",
                List.of("/assets/mazda_cx-5_2022/mazda_cx-5_2022_03.jpg", "/assets/mazda_cx-5_2022/mazda_cx-5_2022_02.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Smart Brake support", "Lane keep assist"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.7, "totalTrips", 16), orderedMap("name", "Alex", "joinDate", "Jan 2023", "totalTrips", 0, "isAllStarHost", false)));

        data.add(carEntry("user2", "Chevrolet Tahoe", "Full-size SUV for families and adventures", 89, "Edinburgh", 2020, "Chevrolet", "Tahoe", "LT",
                List.of("/assets/chevrolet_tahoe_2020/chevrolet_tahoe_2020_01.jpg", "/assets/chevrolet_tahoe_2020/chevrolet_tahoe_2020_02.jpg"),
                orderedMap("seats", 8, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Rear parking sensors", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.6, "totalTrips", 9), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));

        data.add(carEntry("user4", "Honda Accord", "Renowned midsize sedan with roomy interior", 49, "San Francisco", 2020, "Honda", "Accord", "Sport",
                List.of("/assets/honda_accord_2020/honda_accord_2020_01.jpg", "/assets/honda_accord_2020/honda_accord_2020_02.jpg", "/assets/honda_accord_2020/honda_accord_2020_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Collision mitigation braking", "Lane keeping assist"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.5, "totalTrips", 12), orderedMap("name", "Alex", "joinDate", "Jan 2023", "totalTrips", 0, "isAllStarHost", false)));

        data.add(carEntry("user2", "Porsche Macan", "Sporty SUV with dynamic handling and turbo engine", 115, "Edinburgh", 2022, "Porsche", "Macan", "S",
                List.of("/assets/porsche_macan_2022/porsche_macan_2022_01.jpg", "/assets/porsche_macan_2022/porsche_macan_2022_04.jpg", "/assets/porsche_macan_2022/porsche_macan_2022_03.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Porsche Stability Management", "Blind spot monitoring"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.9, "totalTrips", 5), orderedMap("name", "Rowan", "joinDate", "Jun 2023", "totalTrips", 87, "isAllStarHost", true)));

        data.add(carEntry("user3", "Mini Cooper", "Stylish small hatchback with spirited performance", 47, "New York", 2021, "Mini", "Cooper", "S",
                List.of("/assets/mini_cooper_2021/mini_cooper_2021_01.jpg", "/assets/mini_cooper_2021/mini_cooper_2021_03.jpg"),
                orderedMap("seats", 4, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Dynamic Stability Control", "Rear park distance control"), "connectivity", List.of("Bluetooth", "USB charger", "Apple CarPlay")),
                Map.of("average", 4.7, "totalTrips", 9), orderedMap("name", "Sam", "joinDate", "Mar 2024", "totalTrips", 21, "isAllStarHost", false)));
        data.add(carEntry("user3", "Kia Seltos", "Compact SUV with bold design and advanced connectivity", 58, "Edinburgh", 2021, "Kia", "Seltos", "EX",
                List.of("/assets/kia_seltos_2021/kia_seltos_2021_01.jpg"),
                orderedMap("seats", 5, "transmission", "Automatic", "fuelType", "Petrol", "safety", List.of("Vehicle stability management", "Hill assist"), "connectivity", List.of("Bluetooth", "USB charger", "Android Auto")),
                Map.of("average", 4.7, "totalTrips", 14), orderedMap("name", "Sam", "joinDate", "Mar 2024", "totalTrips", 21, "isAllStarHost", false)));

        return data;
    }

    private Map<String, Object> carEntry(String ownerKey, String title, String description, int pricePerDay,
                                          String location, int year, String make, String model, String edition,
                                          List<String> images, Map<String, Object> features,
                                          Map<String, Object> rating, Map<String, Object> hostInfo) {
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("ownerKey", ownerKey);
        entry.put("title", title);
        entry.put("description", description);
        entry.put("pricePerDay", pricePerDay);
        entry.put("location", location);
        entry.put("year", year);
        entry.put("make", make);
        entry.put("model", model);
        entry.put("edition", edition);
        entry.put("images", images);
        entry.put("features", new LinkedHashMap<>(features));
        entry.put("rating", new LinkedHashMap<>(rating));
        entry.put("hostInfo", new LinkedHashMap<>(hostInfo));
        entry.put("available", true);
        return entry;
    }

    private static Map<String, Object> orderedMap(Object... keysAndValues) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < keysAndValues.length; i += 2) {
            map.put((String) keysAndValues[i], keysAndValues[i + 1]);
        }
        return map;
    }
}
