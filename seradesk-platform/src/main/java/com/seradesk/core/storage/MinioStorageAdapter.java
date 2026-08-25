package com.seradesk.core.storage;

import io.minio.BucketExistsArgs;
import io.minio.GetObjectArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.StatObjectArgs;
import io.minio.errors.ErrorResponseException;
import io.minio.http.Method;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * MinIO implementation of the storage port. The bucket is created on first
 * use; presigned URLs let clients transfer bytes directly with the store.
 */
@Component
class MinioStorageAdapter implements StorageProviderPort {

    private static final Logger log = LoggerFactory.getLogger(MinioStorageAdapter.class);

    private final MinioClient client;
    /**
     * Signs presigned URLs against the endpoint BROWSERS can reach. Inside
     * docker-compose the backend talks to {@code minio:9000} but clients hit
     * the host-mapped port — presigning is pure computation, so a second
     * client with the public endpoint needs no connectivity.
     */
    private final MinioClient presignClient;
    private final String bucket;
    private volatile boolean bucketEnsured;

    MinioStorageAdapter(@Value("${seradesk.storage.endpoint:http://localhost:9000}") String endpoint,
                        @Value("${seradesk.storage.public-endpoint:}") String publicEndpoint,
                        @Value("${seradesk.storage.access-key:minioadmin}") String accessKey,
                        @Value("${seradesk.storage.secret-key:minioadminpassword}") String secretKey,
                        @Value("${seradesk.storage.bucket:seradesk}") String bucket) {
        this.client = MinioClient.builder()
                .endpoint(endpoint)
                .credentials(accessKey, secretKey)
                .build();
        String signingEndpoint = publicEndpoint == null || publicEndpoint.isBlank()
                ? endpoint : publicEndpoint;
        this.presignClient = MinioClient.builder()
                .endpoint(signingEndpoint)
                .credentials(accessKey, secretKey)
                .build();
        this.bucket = bucket;
    }

    @Override
    public String presignedUploadUrl(String objectKey, Duration expiry) {
        ensureBucket();
        try {
            return presignClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.PUT)
                    .bucket(bucket)
                    .object(objectKey)
                    .expiry((int) expiry.toSeconds())
                    .build());
        } catch (Exception e) {
            throw new IllegalStateException("Failed to presign upload URL for " + objectKey, e);
        }
    }

    @Override
    public String presignedDownloadUrl(String objectKey, Duration expiry) {
        ensureBucket();
        try {
            return presignClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(bucket)
                    .object(objectKey)
                    .expiry((int) expiry.toSeconds())
                    .build());
        } catch (Exception e) {
            throw new IllegalStateException("Failed to presign download URL for " + objectKey, e);
        }
    }

    @Override
    public boolean objectExists(String objectKey) {
        ensureBucket();
        try {
            client.statObject(StatObjectArgs.builder().bucket(bucket).object(objectKey).build());
            return true;
        } catch (ErrorResponseException e) {
            if ("NoSuchKey".equals(e.errorResponse().code())) {
                return false;
            }
            throw new IllegalStateException("Failed to stat object " + objectKey, e);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to stat object " + objectKey, e);
        }
    }

    @Override
    public byte[] getObjectBytes(String objectKey) {
        ensureBucket();
        try (var stream = client.getObject(GetObjectArgs.builder().bucket(bucket).object(objectKey).build())) {
            return stream.readAllBytes();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to read object " + objectKey, e);
        }
    }

    private void ensureBucket() {
        if (bucketEnsured) {
            return;
        }
        synchronized (this) {
            if (bucketEnsured) {
                return;
            }
            try {
                boolean exists = client.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
                if (!exists) {
                    client.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
                    log.info("Created storage bucket '{}'", bucket);
                }
                bucketEnsured = true;
            } catch (Exception e) {
                throw new IllegalStateException("Storage bucket '" + bucket + "' is unavailable", e);
            }
        }
    }
}
