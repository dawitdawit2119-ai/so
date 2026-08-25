package com.seradesk.reservations.application.port;

import com.seradesk.reservations.domain.BookableResource;

import java.util.List;
import java.util.Optional;

public interface BookableResourceRepositoryPort {

    BookableResource save(BookableResource resource);

    Optional<BookableResource> findById(String tenantId, String id);

    List<BookableResource> findAll(String tenantId);
}
