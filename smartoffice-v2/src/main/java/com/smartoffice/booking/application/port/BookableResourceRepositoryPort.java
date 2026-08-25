package com.smartoffice.booking.application.port;

import com.smartoffice.booking.domain.BookableResource;

import java.util.List;
import java.util.Optional;

public interface BookableResourceRepositoryPort {

    BookableResource save(BookableResource resource);

    Optional<BookableResource> findById(String tenantId, String id);

    List<BookableResource> findAll(String tenantId);
}
