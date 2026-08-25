package com.seradesk.letters.application;

import com.seradesk.identity.AccessControlApi;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.storage.StorageProviderPort;
import com.seradesk.letters.application.port.LetterTemplateRepositoryPort;
import com.seradesk.letters.application.port.TemplateAssetRepositoryPort;
import com.seradesk.letters.domain.LetterTemplate;
import com.seradesk.letters.domain.TemplateAsset;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

/**
 * Letter template designer use cases: canvas layouts (per department or
 * tenant-wide) and the reusable asset library (signatures, seals, stamps)
 * whose bytes go straight to object storage via presigned URLs.
 */
@Service
public class TemplateService {

    public static final String PERMISSION_MANAGE = "letters.templates.manage";

    private static final Duration UPLOAD_URL_TTL = Duration.ofMinutes(15);
    private static final Duration DOWNLOAD_URL_TTL = Duration.ofHours(6);

    private final LetterTemplateRepositoryPort templates;
    private final TemplateAssetRepositoryPort assets;
    private final StorageProviderPort storage;
    private final AccessControlApi accessControl;

    public TemplateService(LetterTemplateRepositoryPort templates, TemplateAssetRepositoryPort assets,
                           StorageProviderPort storage, AccessControlApi accessControl) {
        this.templates = templates;
        this.assets = assets;
        this.storage = storage;
        this.accessControl = accessControl;
    }

    public record AssetWithUrl(TemplateAsset asset, String uploadUrl, String downloadUrl) {
    }

    private void requireManage() {
        RequestContext context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(), PERMISSION_MANAGE);
    }

    /* ---- templates ---- */

    @Transactional
    public LetterTemplate create(String departmentId, String name, String layoutJson) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        return templates.save(LetterTemplate.create(tenantId, departmentId, name, layoutJson));
    }

    @Transactional(readOnly = true)
    public LetterTemplate get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return templates.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("template", id));
    }

    @Transactional(readOnly = true)
    public List<LetterTemplate> list() {
        return templates.findAll(RequestContextHolder.required().tenantId());
    }

    @Transactional
    public LetterTemplate updateLayout(String id, String layoutJson) {
        requireManage();
        LetterTemplate template = get(id);
        template.updateLayout(layoutJson);
        return templates.save(template);
    }

    @Transactional
    public LetterTemplate rename(String id, String name) {
        requireManage();
        LetterTemplate template = get(id);
        template.rename(name);
        return templates.save(template);
    }

    @Transactional
    public LetterTemplate activate(String id) {
        requireManage();
        LetterTemplate template = get(id);
        // One active template per scope: archive the previous one.
        List<LetterTemplate> current = template.departmentId() == null
                ? templates.findActiveTenantWide(template.tenantId())
                : templates.findActiveByDepartment(template.tenantId(), template.departmentId());
        for (LetterTemplate other : current) {
            if (!other.id().equals(id)) {
                other.archive();
                templates.save(other);
            }
        }
        template.activate();
        return templates.save(template);
    }

    @Transactional
    public LetterTemplate archive(String id) {
        requireManage();
        LetterTemplate template = get(id);
        template.archive();
        return templates.save(template);
    }

    /** The template a letter in this department renders with: department-scoped first, tenant-wide fallback. */
    @Transactional(readOnly = true)
    public Optional<LetterTemplate> effectiveForDepartment(String departmentId) {
        String tenantId = RequestContextHolder.required().tenantId();
        List<LetterTemplate> scoped = templates.findActiveByDepartment(tenantId, departmentId);
        if (!scoped.isEmpty()) {
            return Optional.of(scoped.get(0));
        }
        return templates.findActiveTenantWide(tenantId).stream().findFirst();
    }

    /* ---- assets ---- */

    @Transactional
    public AssetWithUrl requestAssetUpload(String name, String kind, String contentType, long sizeBytes) {
        requireManage();
        RequestContext context = RequestContextHolder.required();
        TemplateAsset asset = assets.save(TemplateAsset.request(
                context.tenantId(), name, kind, contentType, sizeBytes, context.employeePositionId()));
        return new AssetWithUrl(asset, storage.presignedUploadUrl(asset.storageKey(), UPLOAD_URL_TTL), null);
    }

    @Transactional
    public TemplateAsset confirmAssetUpload(String assetId) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        TemplateAsset asset = assets.findById(tenantId, assetId)
                .orElseThrow(() -> NotFoundException.of("asset", assetId));
        if (!storage.objectExists(asset.storageKey())) {
            throw new InvalidRequestException("upload_not_found_in_storage",
                    "No uploaded object found for this asset — upload the file first");
        }
        asset.confirmUploaded();
        return assets.save(asset);
    }

    /** Asset library with fresh download URLs — readable by any authenticated user (they place assets on letters). */
    @Transactional(readOnly = true)
    public List<AssetWithUrl> listAssets(String kind) {
        String tenantId = RequestContextHolder.required().tenantId();
        return assets.findAll(tenantId, kind).stream()
                .map(asset -> new AssetWithUrl(asset, null,
                        asset.isUploaded()
                                ? storage.presignedDownloadUrl(asset.storageKey(), DOWNLOAD_URL_TTL)
                                : null))
                .toList();
    }
}
