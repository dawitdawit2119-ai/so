---
name: DMS Type Support
overview: Broaden DMS document support by making type detection and MIME handling catalog-driven, while keeping OnlyOffice limited to supported editor/viewer formats.
todos:
  - id: expand-catalog
    content: Expand the shared document type catalog and MIME mappings.
    status: pending
  - id: infer-types
    content: Add document type inference helpers and use them in DMS create/upload flow.
    status: pending
  - id: unify-validation
    content: Unify MIME validation and MinIO extension resolution around the catalog.
    status: pending
  - id: gate-onlyoffice
    content: Gate OnlyOffice config generation to supported document categories.
    status: pending
  - id: update-docs-tests
    content: Update Swagger DTOs and add focused tests for new behavior.
    status: pending
isProject: false
---

# DMS Document Type Support Plan

## Goal
Support a broad, practical set of document categories in DMS for upload, storage, download, filtering, and preview routing, without pretending every file can be opened in OnlyOffice.

## Core Approach
- Treat `word`, `cell`, `slide`, and `pdf` as OnlyOffice-capable.
- Treat media/text/image as native-preview capable where the client can render them.
- Treat archives, installers, CAD/GIS, fonts, email, 3D models, and unknown files as download-first unless a specialized viewer is later added.
- Move extension and MIME knowledge into a single catalog so DMS validation, MinIO filename generation, and document type inference do not drift.

## Files To Change
- `[packages/be/src/modules/only-office/document-type-catalog.ts](packages/be/src/modules/only-office/document-type-catalog.ts)`
  - Expand extension groups to include office, image, text, archive, CAD, GIS, email, code, 3D model, and existing media/application categories.
  - Add MIME mappings for the new groups.
  - Export helpers for MIME normalization, MIME-to-extension, extension-to-document-type, and MIME-to-document-type.

- `[packages/be/src/modules/only-office/only-office.type.ts](packages/be/src/modules/only-office/only-office.type.ts)`
  - Add missing `EDocumentType` categories such as `gis`, `code`, and `model_3d` if needed.
  - Add missing `EFileType` entries for supported extensions.
  - Keep the alignment assertion between catalog entries and `fileTypeToDocumentType`.

- `[packages/be/src/modules/only-office/document-type.util.ts](packages/be/src/modules/only-office/document-type.util.ts)`
  - Add an `inferDocumentType(originalname, contentType)` helper.
  - Resolve by extension first, then MIME, then `other`.

- `[packages/be/src/modules/minio/minio.type.ts](packages/be/src/modules/minio/minio.type.ts)`
  - Loosen `MinioFileOptions.contentType` from `EBase64Type` to `string` or align `EBase64Type` with the catalog.
  - Prefer `string` long-term because MIME types are open-ended.
  - Replace `validContentTypes` with the catalog-derived allowlist.

- `[packages/be/src/modules/minio/minio.service.ts](packages/be/src/modules/minio/minio.service.ts)`
  - Replace the hardcoded MIME-to-extension map with catalog lookup, then fallback to `mime-types`/subtype/original extension behavior.

- `[apps/server/dms/src/util/dms-upload-mime.util.ts](apps/server/dms/src/util/dms-upload-mime.util.ts)`
  - Use the unified catalog allowlist plus OCR allowlist.
  - Keep explicit archive behavior for OCR skipping.

- `[apps/server/dms/src/util/dms-document-type.util.ts](apps/server/dms/src/util/dms-document-type.util.ts)`
  - Update `OTHER` filtering so it excludes all known concrete document types, not only `word/cell/slide/pdf`.

- `[apps/server/dms/src/module/document/services/document.service.ts](apps/server/dms/src/module/document/services/document.service.ts)`
  - Infer or validate `documentType` against `fileInfo.originalname` and `contentType` during create/upload flow.
  - Only build `onlyOfficeConfig` for OnlyOffice-capable types.
  - Keep non-OnlyOffice documents on the custom upload/download path.
  - Avoid scheduling OCR for archive/application/download-first formats.

- `[apps/server/dms/src/module/document/controllers/document.controller.ts](apps/server/dms/src/module/document/controllers/document.controller.ts)` and DMS DTOs
  - Update Swagger enums/descriptions to include the broader category list.
  - Make `onlyOfficeConfig` nullable in response DTOs if non-OnlyOffice documents are returned.

## Document Type Categories
Use these broad categories:

```ts
word, cell, slide, pdf,
text, image, archive, cad, gis, email,
video, audio, ebook, font, application,
code, model_3d, other
```

## Validation Flow

```mermaid
flowchart TD
  ClientCreate[Client create document] --> FileInfo[File info: originalname and contentType]
  FileInfo --> NormalizeMime[Normalize MIME]
  NormalizeMime --> AllowedCheck[Catalog or OCR MIME allowed]
  AllowedCheck --> InferType[Infer document type]
  InferType --> StoreDoc[Persist document and version]
  StoreDoc --> CapabilityCheck{OnlyOffice capable?}
  CapabilityCheck -->|Yes| OnlyOfficeConfig[Return OnlyOffice config]
  CapabilityCheck -->|No| NativeOrDownload[Return file metadata and download or preview URL]
```

## Test Plan
- Add focused unit tests for document type inference from extension and MIME.
- Add tests for upload MIME validation across office, image, video, archive, GIS/CAD, code, and unknown MIME cases.
- Add service tests confirming `onlyOfficeConfig` is omitted or nullable for non-OnlyOffice categories.
- Run DMS tests and type-check for affected workspaces.