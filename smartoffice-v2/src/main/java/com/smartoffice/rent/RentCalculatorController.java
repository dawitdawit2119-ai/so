package com.smartoffice.rent;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v2/rent")
public class RentCalculatorController {

    public record CalculateRentRequest(double baseRatePerSqMeter, double totalSqMeters, int durationMonths, double penaltyRatePercent) {}

    @PostMapping("/calculate")
    public ResponseEntity<?> calculateRent(@RequestBody CalculateRentRequest request) {
        double monthlyBaseRent = request.baseRatePerSqMeter() * request.totalSqMeters();
        double totalBaseRent = monthlyBaseRent * request.durationMonths();
        double estimatedPenalty = (totalBaseRent * request.penaltyRatePercent()) / 100.0;
        double grandTotal = totalBaseRent + estimatedPenalty;

        Map<String, Object> projection = Map.of(
                "monthlyBaseRent", monthlyBaseRent,
                "durationMonths", request.durationMonths(),
                "totalBaseRent", totalBaseRent,
                "estimatedPenalty", estimatedPenalty,
                "grandTotal", grandTotal
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Rent calculation projection completed",
                "projection", projection
        ));
    }
}
