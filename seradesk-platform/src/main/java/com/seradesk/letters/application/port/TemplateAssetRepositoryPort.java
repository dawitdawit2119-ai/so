package com.seradesk.letters.application.port;

import com.seradesk.letters.domain.TemplateAsset;

import java.util.List;
import java.util.Optional;

public interface TemplateAssetRepositoryPort {

    TemplateAsset save(TemplateAsset asset);

    Optional<TemplateAsset> findById(String tenantId, String id);

    List<TemplateAsset> findAll(String tenantId, String kind);
}
