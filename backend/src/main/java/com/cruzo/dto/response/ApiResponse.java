package com.cruzo.dto.response;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ApiResponse {

    public static Map<String, Object> success() {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        return r;
    }

    public static Map<String, Object> success(Object data) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("data", data);
        return r;
    }

    public static <T> Map<String, Object> successWithCount(List<T> data) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("count", data.size());
        r.put("data", data);
        return r;
    }

    public static Map<String, Object> successMessage(String message) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("message", message);
        return r;
    }

    public static Map<String, Object> successWithMessageAndData(String message, Object data) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("message", message);
        r.put("data", data);
        return r;
    }

    public static Map<String, Object> successAuth(String message, Object data, String token) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("message", message);
        r.put("data", data);
        r.put("token", token);
        return r;
    }

    public static Map<String, Object> successReviews(int count, double averageRating, List<?> data) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", true);
        r.put("count", count);
        r.put("averageRating", averageRating);
        r.put("data", data);
        return r;
    }

    public static Map<String, Object> error(String message) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("success", false);
        r.put("message", message);
        return r;
    }
}
