package com.seradesk.letters.adapter.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.seradesk.letters.application.TemplateService;
import com.seradesk.letters.domain.LetterTemplate;
import com.seradesk.letters.domain.TemplateAsset;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2/letter-templates")
public class TemplateController {

    private final TemplateService templateService;

    public TemplateController(TemplateService templateService) {
        this.templateService = templateService;
    }

    public record CreateTemplateRequest(String departmentId, @NotBlank String name, JsonNode layout) {
    }

    public record LayoutRequest(JsonNode layout) {
    }

    public record RenameRequest(@NotBlank String name) {
    }

    public record TemplateResponse(String id, String departmentId, String name, String layout,
                                   String status, String updatedAt) {
        static TemplateResponse from(LetterTemplate template) {
            return new TemplateResponse(template.id(), template.departmentId(), template.name(),
                    template.layoutJson(), template.status(), template.updatedAt().toString());
        }
    }

    public record AssetUploadRequest(@NotBlank String name, @NotBlank String kind,
                                     String contentType, @Positive long sizeBytes) {
    }

    public record AssetResponse(String id, String name, String kind, String contentType,
                                long sizeBytes, String status, String uploadUrl, String downloadUrl) {
        static AssetResponse of(TemplateAsset asset, String uploadUrl, String downloadUrl) {
            return new AssetResponse(asset.id(), asset.name(), asset.kind(), asset.contentType(),
                    asset.sizeBytes(), asset.status(), uploadUrl, downloadUrl);
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TemplateResponse create(@Valid @RequestBody CreateTemplateRequest request) {
        return TemplateResponse.from(templateService.create(request.departmentId(), request.name(),
                request.layout() == null ? null : request.layout().toString()));
    }

    @GetMapping
    public List<TemplateResponse> list() {
        return templateService.list().stream().map(TemplateResponse::from).toList();
    }

    @GetMapping("/effective")
    public TemplateResponse effective(@RequestParam String departmentId) {
        return templateService.effectiveForDepartment(departmentId)
                .map(TemplateResponse::from)
                .orElse(null);
    }

    @GetMapping("/{id}")
    public TemplateResponse get(@PathVariable String id) {
        return TemplateResponse.from(templateService.get(id));
    }

    @PutMapping("/{id}/layout")
    public TemplateResponse updateLayout(@PathVariable String id, @RequestBody LayoutRequest request) {
        return TemplateResponse.from(templateService.updateLayout(id,
                request.layout() == null ? null : request.layout().toString()));
    }

    @PatchMapping("/{id}/rename")
    public TemplateResponse rename(@PathVariable String id, @Valid @RequestBody RenameRequest request) {
        return TemplateResponse.from(templateService.rename(id, request.name()));
    }

    @PatchMapping("/{id}/activate")
    public TemplateResponse activate(@PathVariable String id) {
        return TemplateResponse.from(templateService.activate(id));
    }

    @PatchMapping("/{id}/archive")
    public TemplateResponse archive(@PathVariable String id) {
        return TemplateResponse.from(templateService.archive(id));
    }

    /* ---- asset library ---- */

    @PostMapping("/assets")
    @ResponseStatus(HttpStatus.CREATED)
    public AssetResponse requestAssetUpload(@Valid @RequestBody AssetUploadRequest request) {
        TemplateService.AssetWithUrl result = templateService.requestAssetUpload(
                request.name(), request.kind(), request.contentType(), request.sizeBytes());
        return AssetResponse.of(result.asset(), result.uploadUrl(), null);
    }

    @PatchMapping("/assets/{id}/uploaded")
    public AssetResponse confirmAsset(@PathVariable String id) {
        return AssetResponse.of(templateService.confirmAssetUpload(id), null, null);
    }

    @GetMapping("/assets")
    public List<AssetResponse> listAssets(@RequestParam(required = false) String kind) {
        return templateService.listAssets(kind).stream()
                .map(result -> AssetResponse.of(result.asset(), null, result.downloadUrl()))
                .toList();
    }
}
