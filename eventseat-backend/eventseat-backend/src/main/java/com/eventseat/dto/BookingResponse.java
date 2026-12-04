
package com.eventseat.dto;

import com.eventseat.entity.Booking;

import java.time.LocalDateTime;

public class BookingResponse {

    private Long bookingId;
    private Long holdId;
    private Long eventId;
    private String eventTitle;
    private Integer seats;
    private String status;
    private String idempotencyKey;
    private LocalDateTime bookedAt;

    public BookingResponse(Booking booking) {

        this.bookingId = booking.getId();

        this.holdId = booking.getHold().getId();

        this.eventId = booking.getHold().getEvent().getId();

        this.eventTitle = booking.getHold().getEvent().getTitle();

        this.seats = booking.getHold().getSeats();

        this.status = booking.getStatus().name();

        this.idempotencyKey = booking.getIdempotencyKey();

        this.bookedAt = booking.getBookedAt();
    }

    public Long getBookingId() {
        return bookingId;
    }

    public Long getHoldId() {
        return holdId;
    }

    public Long getEventId() {
        return eventId;
    }

    public String getEventTitle() {
        return eventTitle;
    }

    public Integer getSeats() {
        return seats;
    }

    public String getStatus() {
        return status;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public LocalDateTime getBookedAt() {
        return bookedAt;
    }
}
