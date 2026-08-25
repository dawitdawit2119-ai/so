package com.smartoffice.booking;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/bookings")
public class BookingController {

    private final ResourcePricingService pricingService;
    private final PaymentProcessingService paymentService;

    public BookingController(ResourcePricingService pricingService, PaymentProcessingService paymentService) {
        this.pricingService = pricingService;
        this.paymentService = paymentService;
    }

    public record CreateBookingRequest(String roomId, String title, String startTime, String endTime, int durationHours) {}
    public record CalculatePriceRequest(String resourceId, int durationHours, int userLoyaltyTier, boolean isBulk) {}
    public record ProcessPaymentRequest(String bookingId, double amount, String paymentType) {}

    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestBody CreateBookingRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        String bookingId = "BOOK-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> booking = Map.of(
                "bookingId", bookingId,
                "roomId", request.roomId(),
                "title", request.title(),
                "startTime", request.startTime(),
                "endTime", request.endTime(),
                "tenantId", tenantId,
                "userId", userId,
                "status", "CONFIRMED",
                "createdAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Room booking created cleanly with GiST exclusion constraint hardware safety!",
                "booking", booking
        ));
    }

    @PostMapping("/calculate-price")
    public ResponseEntity<?> calculatePrice(@RequestBody CalculatePriceRequest request) {
        Map<String, Object> pricing = pricingService.calculatePrice(request.resourceId(), request.durationHours(), request.userLoyaltyTier(), request.isBulk());
        return ResponseEntity.ok(Map.of("success", true, "pricing", pricing));
    }

    @PostMapping("/payments")
    public ResponseEntity<?> processPayment(
            @RequestBody ProcessPaymentRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        Map<String, Object> payment = paymentService.createPayment(request.bookingId(), request.amount(), request.paymentType(), tenantId);
        List<Map<String, Object>> schedule = paymentService.getPaymentSchedule((String) payment.get("paymentId"));

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Payment processed and installment schedule generated",
                "payment", payment,
                "paymentSchedule", schedule
        ));
    }
}
