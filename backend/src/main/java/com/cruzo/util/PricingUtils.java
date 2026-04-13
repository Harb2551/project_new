package com.cruzo.util;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class PricingUtils {

    public static BigDecimal computeRentalCost(int duration, BigDecimal dailyRate) {
        if (duration <= 0) return BigDecimal.ZERO;
        return BigDecimal.valueOf(duration).multiply(dailyRate);
    }

    public static boolean hasDuplicateCodes(List<String> codes) {
        if (codes == null || codes.isEmpty()) return false;
        Set<String> seen = new HashSet<>();
        for (String code : codes) {
            if (!seen.add(code.toUpperCase())) return true;
        }
        return false;
    }
}
