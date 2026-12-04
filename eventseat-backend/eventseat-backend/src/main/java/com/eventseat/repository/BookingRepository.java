package com.eventseat.repository;

import com.eventseat.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByIdempotencyKey(String idempotencyKey);

    Optional<Booking> findByHold_Id(Long holdId);

    // Get bookings belonging to a particular customer
    List<Booking> findByHold_User_IdOrderByBookedAtDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b FROM Booking b
        WHERE b.id = :bookingId
        AND b.hold.user.id = :userId
        """)
    Optional<Booking> findByIdAndUserIdForUpdate(
        @Param("bookingId") Long bookingId,
        @Param("userId") Long userId
    );
}