
package com.eventseat.repository;

import com.eventseat.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EventRepository extends JpaRepository<Event, Long> {

    // Atomically reserve seats
    @Modifying
    @Query(value = """
        UPDATE events
        SET available_seats = available_seats - :seats
        WHERE id = :eventId
        AND available_seats >= :seats
        """, nativeQuery = true)
    int reserveSeats(
        @Param("eventId") Long eventId,
        @Param("seats") Integer seats
    );

    // Release seats when a hold expires or booking is cancelled
    @Modifying
    @Query(value = """
        UPDATE events
        SET available_seats =
            LEAST(capacity, available_seats + :seats)
        WHERE id = :eventId
        """, nativeQuery = true)
    int releaseSeats(
        @Param("eventId") Long eventId,
        @Param("seats") Integer seats
    );
}
