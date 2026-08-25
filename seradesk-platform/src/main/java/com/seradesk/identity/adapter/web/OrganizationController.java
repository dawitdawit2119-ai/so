package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.OrganizationService;
import com.seradesk.identity.domain.Organization;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/identity/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    public record CreateOrganizationRequest(@NotBlank String name, Map<String, Object> attributes) {
    }

    public record OrganizationResponse(String id, String name, String status,
                                       Map<String, Object> attributes, String createdAt) {
        static OrganizationResponse from(Organization organization) {
            return new OrganizationResponse(organization.id(), organization.name(), organization.status(),
                    organization.attributes(), organization.createdAt().toString());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrganizationResponse create(@Valid @RequestBody CreateOrganizationRequest request) {
        return OrganizationResponse.from(organizationService.create(request.name(), request.attributes()));
    }

    @GetMapping
    public List<OrganizationResponse> list() {
        return organizationService.list().stream().map(OrganizationResponse::from).toList();
    }

    @GetMapping("/{id}")
    public OrganizationResponse get(@PathVariable String id) {
        return OrganizationResponse.from(organizationService.get(id));
    }

    @PutMapping("/{id}/attributes")
    public OrganizationResponse updateAttributes(@PathVariable String id,
                                                 @RequestBody Map<String, Object> attributes) {
        return OrganizationResponse.from(organizationService.updateAttributes(id, attributes));
    }

    @PatchMapping("/{id}/activate")
    public OrganizationResponse activate(@PathVariable String id) {
        return OrganizationResponse.from(organizationService.activate(id));
    }

    @PatchMapping("/{id}/debar")
    public OrganizationResponse debar(@PathVariable String id) {
        return OrganizationResponse.from(organizationService.debar(id));
    }
}
