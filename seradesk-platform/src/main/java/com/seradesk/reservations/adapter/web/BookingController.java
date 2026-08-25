package com.seradesk.reservations.adapter.web;

import com.seradesk.reservations.application.BookingService;
import com.seradesk.reservations.application.ResourceService;
import com.seradesk.reservations.domain.BookableResource;
import com.seradesk.reservations.domain.Booking;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/reservations")
public class BookingController {

    private final ResourceService resourceService;
    private final BookingService bookingService;

    public BookingController(ResourceService resourceService, BookingService bookingService) {
        this.resourceService = resourceService;
        this.bookingService = bookingService;
    }

    public record CreateResourceRequest(@NotBlank String name, @NotBlank String resourceType,
                                        String departmentId, Map<String, Object> attributes) {
    }

    public record BookRequest(@NotBlank String resourceId, @NotNull Instant startTime,
                              @NotNull Instant endTime, String purpose, Map<String, Object> attributes) {
    }

    public record ResourceResponse(String id, String name, String resourceType, String departmentId,
                                   boolean active, Map<String, Object> attributes) {
        static ResourceResponse from(BookableResource resource) {
            return new ResourceResponse(resource.id(), resource.name(), resource.resourceType(),
                    resource.departmentId(), resource.active(), resource.attributes());
        }
    }

    public record BookingResponse(String id, String resourceId, String bookedByActorId, String startTime,
                                  String endTime, String status, String purpose) {
        static BookingResponse from(Booking booking) {
            return new BookingResponse(booking.id(), booking.resourceId(), booking.bookedByActorId(),
                    booking.startTime().toString(), booking.endTime().toString(),
                    booking.status(), booking.purpose());
        }
    }

    @PostMapping("/resources")
    @ResponseStatus(HttpStatus.CREATED)
    public ResourceResponse createResource(@Valid @RequestBody CreateResourceRequest request) {
        return ResourceResponse.from(resourceService.create(request.name(), request.resourceType(),
                request.departmentId(), request.attributes()));
    }

    @GetMapping("/resources")
    public List<ResourceResponse> listResources() {
        return resourceService.list().stream().map(ResourceResponse::from).toList();
    }

    @PatchMapping("/resources/{id}/activate")
    public ResourceResponse activate(@PathVariable String id) {
        return ResourceResponse.from(resourceService.activate(id));
    }

    @PatchMapping("/resources/{id}/deactivate")
    public ResourceResponse deactivate(@PathVariable String id) {
        return ResourceResponse.from(resourceService.deactivate(id));
    }

    @GetMapping("/resources/{id}/schedule")
    public List<BookingResponse> schedule(@PathVariable String id) {
        return bookingService.resourceSchedule(id).stream().map(BookingResponse::from).toList();
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse book(@Valid @RequestBody BookRequest request) {
        return BookingResponse.from(bookingService.book(request.resourceId(), request.startTime(),
                request.endTime(), request.purpose(), request.attributes()));
    }

    @GetMapping("/bookings/my")
    public List<BookingResponse> myBookings() {
        return bookingService.myBookings().stream().map(BookingResponse::from).toList();
    }

    @PatchMapping("/bookings/{id}/cancel")
    public BookingResponse cancel(@PathVariable String id) {
        return BookingResponse.from(bookingService.cancel(id));
    }
}
