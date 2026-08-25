/**
 * Booking bounded context: reservable resources (meeting rooms, vehicles,
 * venues) and conflict-free time reservations. Double-booking is impossible at
 * the database level — a PostgreSQL {@code tstzrange} GIST exclusion
 * constraint rejects overlapping open bookings even under concurrent writes.
 */
package com.seradesk.reservations;
