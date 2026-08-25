package com.seradesk.core.storage;

import java.time.Duration;

/**
 * Core port for object storage. Files never pass through the application —
 * clients upload/download directly against presigned URLs; the platform only
 * brokers keys and URLs. Implementations (MinIO, S3) must be behaviorally
 * interchangeable (LSP).
 */
public interface StorageProviderPort {

    /** A presigned PUT URL the client uploads the object bytes to. */
    String presignedUploadUrl(String objectKey, Duration expiry);

    /** A presigned GET URL for downloading the object. */
    String presignedDownloadUrl(String objectKey, Duration expiry);

    /** Whether the object exists (used to confirm an upload actually happened). */
    boolean objectExists(String objectKey);

    /** The object's bytes — for server-side rendering (PDF letterheads, previews). */
    byte[] getObjectBytes(String objectKey);
}
