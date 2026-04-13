package com.cruzo.util;

import java.time.*;
import java.time.format.DateTimeFormatter;

public class DateUtils {

    public static int calculateRentalDuration(LocalDateTime startDate, LocalDateTime endDate) {
        long days = Duration.between(startDate, endDate).toDays();
        return days == 0 ? 1 : (int) days;
    }

    public static int calculateDisplayDays(LocalDateTime startDate, LocalDateTime endDate) {
        long days = Duration.between(startDate, endDate).toDays();
        return Math.max((int) days, 1);
    }

    public static boolean checkDateRangeOverlap(LocalDateTime start1, LocalDateTime end1,
                                                 LocalDateTime start2, LocalDateTime end2) {
        if (start1 == null || end1 == null || start2 == null || end2 == null) return false;
        return !(end1.compareTo(start2) <= 0 || end2.compareTo(start1) <= 0);
    }

    public static LocalDateTime parseDateString(String dateStr) {
        if (dateStr == null || dateStr.isBlank()) {
            throw new IllegalArgumentException("Date string is null or empty");
        }

        if (dateStr.contains("T")) {
            if (dateStr.endsWith("Z")) {
                return LocalDateTime.ofInstant(Instant.parse(dateStr), ZoneOffset.UTC);
            }
            return LocalDateTime.parse(dateStr, DateTimeFormatter.ISO_DATE_TIME);
        }

        return LocalDate.parse(dateStr).atStartOfDay();
    }
}
