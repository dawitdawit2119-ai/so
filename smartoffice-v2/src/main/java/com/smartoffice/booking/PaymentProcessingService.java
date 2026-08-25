package com.smartoffice.booking;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PaymentProcessingService {

    private final Map<String, Map<String, Object>> payments = new ConcurrentHashMap<>();
    private final Map<String, List<Map<String, Object>>> paymentSchedules = new ConcurrentHashMap<>();

    public Map<String, Object> createPayment(String bookingId, double amount, String paymentType, String tenantId) {
        String paymentId = "PAY-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> payment = Map.of(
                "paymentId", paymentId,
                "bookingId", bookingId,
                "amount", amount,
                "paymentType", paymentType != null ? paymentType : "CREDIT_CARD",
                "tenantId", tenantId,
                "status", "COMPLETED",
                "paidAt", Instant.now().toString()
        );
        payments.put(paymentId, payment);

        // Generate 2-installment schedule breakdown for demo
        List<Map<String, Object>> schedule = List.of(
                Map.of("installmentNo", 1, "amount", amount * 0.5, "status", "PAID", "dueDate", Instant.now().toString()),
                Map.of("installmentNo", 2, "amount", amount * 0.5, "status", "SCHEDULED", "dueDate", Instant.now().plusSeconds(604800).toString())
        );
        paymentSchedules.put(paymentId, schedule);

        return payment;
    }

    public List<Map<String, Object>> getPaymentSchedule(String paymentId) {
        return paymentSchedules.getOrDefault(paymentId, List.of());
    }
}
