
package com.eventseat.service;

import com.eventseat.entity.Booking;
import com.eventseat.entity.SeatHold;
import com.eventseat.enums.BookingStatus;
import com.eventseat.enums.HoldStatus;
import com.eventseat.exception.HoldExpiredException;
import com.eventseat.repository.BookingRepository;
import com.eventseat.repository.SeatHoldRepository;
import com.eventseat.repository.EventRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SeatHoldRepository holdRepository;
    private final EventRepository eventRepository;

    public BookingService(
            BookingRepository bookingRepository,
            SeatHoldRepository holdRepository,
            EventRepository eventRepository) {

        this.bookingRepository = bookingRepository;
        this.holdRepository = holdRepository;
        this.eventRepository = eventRepository;
    }

    // CONFIRM BOOKING
    @Transactional(noRollbackFor = HoldExpiredException.class)
    public Booking confirmBooking(
            Long holdId,
            Long userId,
            String idempotencyKey) {

        if (idempotencyKey == null
                || idempotencyKey.isBlank()
                || idempotencyKey.length() > 255) {

            throw new IllegalArgumentException(
                    "A valid idempotency key is required"
            );
        }

        // Check existing booking for idempotency
        Booking existing = bookingRepository
                .findByIdempotencyKey(idempotencyKey)
                .orElse(null);

        if (existing != null) {

            if (!existing.getHold().getUser().getId().equals(userId)
                    || !existing.getHold().getId().equals(holdId)) {

                throw new IllegalStateException(
                        "Idempotency key already used for another request"
                );
            }

            return existing;
        }

        // Lock hold and verify ownership
        SeatHold hold = holdRepository
                .findByIdAndUserIdForUpdate(holdId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Hold not found or you do not own this hold"
                        )
                );

        if (hold.getStatus() == HoldStatus.CONFIRMED) {
            throw new IllegalStateException(
                    "This hold has already been confirmed"
            );
        }

        // Handle holds already expired by scheduled cleanup
        if (hold.getStatus() == HoldStatus.EXPIRED) {
            throw new HoldExpiredException(
                    "Hold has expired. Please reserve again."
            );
        }

        if (hold.getStatus() != HoldStatus.ACTIVE) {
            throw new IllegalStateException(
                    "This hold is no longer active"
            );
        }

        // Check expiry
        if (!hold.getExpiresAt().isAfter(LocalDateTime.now())) {

            hold.setStatus(HoldStatus.EXPIRED);
            holdRepository.save(hold);

            eventRepository.releaseSeats(
                    hold.getEvent().getId(),
                    hold.getSeats()
            );

            throw new HoldExpiredException(
                    "Hold has expired. Please reserve again."
            );
        }

        // Confirm hold
        hold.setStatus(HoldStatus.CONFIRMED);
        holdRepository.save(hold);

        // Create booking
        Booking booking = new Booking();
        booking.setHold(hold);
        booking.setIdempotencyKey(idempotencyKey);
        booking.setStatus(BookingStatus.CONFIRMED);

        return bookingRepository.save(booking);
    }

    // CANCEL BOOKING
    @Transactional
    public Booking cancelBooking(Long bookingId, Long userId) {

        // Lock booking and verify ownership
        Booking booking = bookingRepository
                .findByIdAndUserIdForUpdate(bookingId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found or you do not own this booking"
                        )
                );

        // Prevent duplicate cancellation
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            return booking;
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new IllegalStateException(
                    "Only confirmed bookings can be cancelled"
            );
        }

        // Update booking status
        booking.setStatus(BookingStatus.CANCELLED);

        // Update hold status
        SeatHold hold = booking.getHold();
        hold.setStatus(HoldStatus.CANCELLED);
        holdRepository.save(hold);

        // Release seats
        int updatedRows = eventRepository.releaseSeats(
                hold.getEvent().getId(),
                hold.getSeats()
        );

        if (updatedRows == 0) {
            throw new IllegalStateException(
                    "Unable to release seats"
            );
        }

        return bookingRepository.save(booking);
    }

    // GET MY BOOKINGS
    @Transactional(readOnly = true)
    public List<Booking> getMyBookings(Long userId) {

        return bookingRepository
                .findByHold_User_IdOrderByBookedAtDesc(userId);
    }
}
