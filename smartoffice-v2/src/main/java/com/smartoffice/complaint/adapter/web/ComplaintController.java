package com.smartoffice.complaint.adapter.web;

import com.smartoffice.complaint.application.ComplaintService;
import com.smartoffice.complaint.domain.Complaint;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    public record SubmitComplaintRequest(@NotBlank String subject, @NotBlank String description,
                                         String departmentId, Map<String, Object> attributes) {
    }

    public record RemarkRequest(@NotBlank String remark) {
    }

    public record RouteRequest(@NotBlank String departmentId) {
    }

    public record ComplaintResponse(String id, String trackingCode, String subject, String description,
                                    String departmentId, String status, String resolution,
                                    String createdAt) {
        static ComplaintResponse from(Complaint complaint) {
            return new ComplaintResponse(complaint.id(), complaint.trackingCode(), complaint.subject(),
                    complaint.description(), complaint.departmentId(), complaint.status(),
                    complaint.resolution(), complaint.createdAt().toString());
        }
    }

    /** Public status view: only what an anonymous complainant should see. */
    public record TrackingResponse(String trackingCode, String status, String resolution,
                                   String createdAt) {
        static TrackingResponse from(Complaint complaint) {
            return new TrackingResponse(complaint.trackingCode(), complaint.status(),
                    complaint.resolution(), complaint.createdAt().toString());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TrackingResponse submit(@Valid @RequestBody SubmitComplaintRequest request) {
        return TrackingResponse.from(complaintService.submit(request.subject(), request.description(),
                request.departmentId(), request.attributes()));
    }

    @GetMapping("/track/{trackingCode}")
    public TrackingResponse track(@PathVariable String trackingCode) {
        return TrackingResponse.from(complaintService.track(trackingCode));
    }

    @GetMapping
    public List<ComplaintResponse> list(@RequestParam(required = false) String departmentId,
                                        @RequestParam(required = false) String status) {
        List<Complaint> result = departmentId != null
                ? complaintService.listByDepartment(departmentId)
                : complaintService.listByStatus(status == null ? Complaint.STATUS_SUBMITTED : status);
        return result.stream().map(ComplaintResponse::from).toList();
    }

    @PatchMapping("/{id}/start-review")
    public ComplaintResponse startReview(@PathVariable String id) {
        return ComplaintResponse.from(complaintService.startReview(id));
    }

    @PatchMapping("/{id}/resolve")
    public ComplaintResponse resolve(@PathVariable String id, @Valid @RequestBody RemarkRequest request) {
        return ComplaintResponse.from(complaintService.resolve(id, request.remark()));
    }

    @PatchMapping("/{id}/dismiss")
    public ComplaintResponse dismiss(@PathVariable String id, @Valid @RequestBody RemarkRequest request) {
        return ComplaintResponse.from(complaintService.dismiss(id, request.remark()));
    }

    @PatchMapping("/{id}/route")
    public ComplaintResponse route(@PathVariable String id, @Valid @RequestBody RouteRequest request) {
        return ComplaintResponse.from(complaintService.route(id, request.departmentId()));
    }
}
