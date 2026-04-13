package com.cruzo;

import com.cruzo.entity.Car;
import com.cruzo.entity.User;
import com.cruzo.repository.CarRepository;
import com.cruzo.repository.UserRepository;
import com.cruzo.security.JwtUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
public class CarHostingTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private CarRepository carRepository;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private ObjectMapper objectMapper;

    private User userA, userB;
    private String tokenA;

    // Hosting payload used across tests
    private String hostCarPayload;

    @BeforeEach
    void setUp() {
        // Create test users
        userA = userRepository.save(User.builder()
                .email("hosta@cartest.com")
                .password(passwordEncoder.encode("Test@1234"))
                .name("Host A")
                .build());
        userB = userRepository.save(User.builder()
                .email("hostb@cartest.com")
                .password(passwordEncoder.encode("Test@1234"))
                .name("Host B")
                .build());

        // Login first user
        tokenA = jwtUtil.generateToken(userA.getId());

        // Hosting payload used across tests
        hostCarPayload = """
                {
                    "make": "Honda",
                    "model": "City",
                    "year": 2022,
                    "edition": "VX",
                    "location": "Edinburgh",
                    "pricePerDay": "1500.00",
                    "description": "A well-maintained Honda City, perfect for city drives.",
                    "images": ["/assets/sample/car-sample.jpg"],
                    "available": true,
                    "features": {
                        "seats": 5,
                        "transmission": "Automatic",
                        "fuelType": "Petrol",
                        "safety": ["ABS", "Airbags"],
                        "connectivity": ["Bluetooth", "USB"]
                    }
                }
                """;
    }

    @Test
    void testHostingACarReturnsSuccessResponse() throws Exception {
        // Submit the car hosting form with full details
        MvcResult result = mockMvc.perform(post("/api/cars/host")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(hostCarPayload))
                .andReturn();

        // Car should be hosted successfully with all fields and valid timestamps
        assertEquals(201, result.getResponse().getStatus());
        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        assertTrue(body.path("success").asBoolean());

        JsonNode data = body.path("data");
        assertNotNull(data.get("id"));
        assertEquals(userA.getId().intValue(), data.path("ownerId").asInt());
        assertEquals("Honda City", data.path("title").asText());
        assertEquals("Honda", data.path("make").asText());
        assertEquals("City", data.path("model").asText());
        assertEquals(2022, data.path("year").asInt());
        assertEquals("VX", data.path("edition").asText());
        assertEquals("Edinburgh", data.path("location").asText());
        assertEquals(1500.0, data.path("pricePerDay").asDouble());
        assertEquals("A well-maintained Honda City, perfect for city drives.", data.path("description").asText());
        assertEquals("/assets/sample/car-sample.jpg", data.path("images").get(0).asText());
        assertEquals(5, data.path("features").path("seats").asInt());
        assertEquals("Automatic", data.path("features").path("transmission").asText());
        assertTrue(data.path("available").asBoolean());
        assertEquals(0.0, data.path("rating").path("average").asDouble());
        assertNotNull(data.path("hostInfo").get("name"));
        assertNotNull(data.path("createdAt"));
        assertNotNull(data.path("updatedAt"));
    }

    @Test
    void testHostingACarSavesToDb() throws Exception {
        // Submit the car hosting form
        mockMvc.perform(post("/api/cars/host")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(hostCarPayload));

        // Car should be persisted with the correct owner and all field values
        List<Car> cars = carRepository.findByOwner(userA);
        assertFalse(cars.isEmpty());
        Car savedCar = cars.get(0);
        assertEquals(userA.getId(), savedCar.getOwner().getId());
        assertEquals("Honda City", savedCar.getTitle());
        assertEquals("Honda", savedCar.getMake());
        assertEquals("City", savedCar.getModel());
        assertEquals(2022, savedCar.getYear());
        assertEquals("VX", savedCar.getEdition());
        assertEquals("Edinburgh", savedCar.getLocation());
        assertEquals(0, savedCar.getPricePerDay().compareTo(new BigDecimal("1500.00")));
        assertEquals("A well-maintained Honda City, perfect for city drives.", savedCar.getDescription());
        assertEquals(List.of("/assets/sample/car-sample.jpg"), savedCar.getImages());
        assertEquals(5, ((Number) savedCar.getFeatures().get("seats")).intValue());
        assertEquals("Automatic", savedCar.getFeatures().get("transmission"));
        assertTrue(savedCar.getAvailable());
        assertEquals(0.0, ((Number) savedCar.getRating().get("average")).doubleValue());
        assertNotNull(savedCar.getHostInfo().get("name"));
        assertNotNull(savedCar.getCreatedAt());
        assertNotNull(savedCar.getUpdatedAt());
    }

    @Test
    void testUpdatingCarReflectsChangesInResponse() throws Exception {
        // Host a car
        Car car = carRepository.save(Car.builder()
                .owner(userA).title("Honda City").make("Honda").model("City")
                .year(2022).pricePerDay(new BigDecimal("1500.00")).location("Edinburgh").build());

        // Update the car's make, model, and year
        MvcResult result = mockMvc.perform(put("/api/cars/" + car.getId())
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "make", "Toyota", "model", "Camry", "year", 2023))))
                .andReturn();

        // Response should reflect the updated details and derived title
        assertEquals(200, result.getResponse().getStatus());
        JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).path("data");
        assertEquals("Toyota Camry", data.path("title").asText());
        assertEquals("Toyota", data.path("make").asText());
        assertEquals("Camry", data.path("model").asText());
        assertEquals(2023, data.path("year").asInt());
        assertEquals("Edinburgh", data.path("location").asText());
    }

    @Test
    void testUpdatingCarPersistsToDb() throws Exception {
        // Host a car
        Car car = carRepository.save(Car.builder()
                .owner(userA).title("Honda City").make("Honda").model("City")
                .year(2022).pricePerDay(new BigDecimal("1500.00")).location("Edinburgh").build());

        // Update the car's make, model, and year
        mockMvc.perform(put("/api/cars/" + car.getId())
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "make", "Toyota", "model", "Camry", "year", 2023))));

        // Changes should be written to the database
        Car updated = carRepository.findById(car.getId()).orElse(null);
        assertNotNull(updated);
        assertEquals("Toyota Camry", updated.getTitle());
        assertEquals("Toyota", updated.getMake());
        assertEquals("Camry", updated.getModel());
        assertEquals(2023, updated.getYear());
    }

    @Test
    void testMarkingCarUnavailableReflectsOnGet() throws Exception {
        // Host a car
        Car car = carRepository.save(Car.builder()
                .owner(userA).title("Honda City").make("Honda").model("City")
                .year(2022).pricePerDay(new BigDecimal("1500.00")).location("Edinburgh").available(true).build());

        // Mark the car as unavailable
        MvcResult putResult = mockMvc.perform(put("/api/cars/" + car.getId())
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("available", false))))
                .andReturn();
        assertEquals(200, putResult.getResponse().getStatus());

        // Availability change should be persisted and visible on GET
        MvcResult getResult = mockMvc.perform(get("/api/cars/" + car.getId())).andReturn();
        assertEquals(200, getResult.getResponse().getStatus());
        JsonNode getData = objectMapper.readTree(getResult.getResponse().getContentAsString()).path("data");
        assertFalse(getData.path("available").asBoolean());
    }

    @Test
    void testMyCarsOnlyShowsOwnListings() throws Exception {
        // Host a car for each user
        Car carA = carRepository.save(Car.builder()
                .owner(userA).title("Honda City").make("Honda").model("City")
                .pricePerDay(new BigDecimal("1500.00")).location("Edinburgh").build());
        Car carB = carRepository.save(Car.builder()
                .owner(userB).title("Toyota Camry").make("Toyota").model("Camry")
                .pricePerDay(new BigDecimal("2000.00")).location("New York").build());

        // Fetch the first user's car list
        MvcResult result = mockMvc.perform(get("/api/cars/my-cars")
                        .header("Authorization", "Bearer " + tokenA))
                .andReturn();

        // Only the first user's car should appear
        assertEquals(200, result.getResponse().getStatus());
        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        JsonNode data = body.path("data");
        List<Integer> hostedIds = new java.util.ArrayList<>();
        for (JsonNode item : data) {
            hostedIds.add(item.path("id").asInt());
        }
        assertTrue(hostedIds.contains(carA.getId().intValue()));
        assertFalse(hostedIds.contains(carB.getId().intValue()));
        assertEquals(1, body.path("count").asInt());
    }
}
