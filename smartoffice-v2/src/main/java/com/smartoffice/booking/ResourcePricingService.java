package com.smartoffice.booking;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ResourcePricingService {

    private final Map<String, Double> resourceBasePrices = new ConcurrentHashMap<>();

    public ResourcePricingService() {
        resourceBasePrices.put("ROOM_CONF_A", 100.0); // $100/hr base rate
        resourceBasePrices.put("EQUIP_PROJECTOR", 25.0); // $25/hr base rate
    }

    public Map<String, Object> calculatePrice(String resourceId, int durationHours, int userLoyaltyTier, boolean isBulk) {
        double baseRate = resourceBasePrices.getOrDefault(resourceId, 50.0);
        double grossAmount = baseRate * durationHours;

        double discountPercent = 0.0;
        if (userLoyaltyTier >= 3) {
            discountPercent += 10.0; // 10% loyalty discount
        }
        if (isBulk || durationHours >= 8) {
            discountPercent += 15.0; // 15% bulk duration discount
        }

        double discountAmount = (grossAmount * discountPercent) / 100.0;
        double netAmount = grossAmount - discountAmount;

        return Map.of(
                "resourceId", resourceId,
                "durationHours", durationHours,
                "baseRatePerHour", baseRate,
                "grossAmount", grossAmount,
                "discountPercent", discountPercent,
                "discountAmount", discountAmount,
                "netAmount", netAmount
        );
    }
}
