
package com.eventseat.dto;

import com.eventseat.entity.SeatHold;

import java.time.LocalDateTime;

public class SeatHoldResponse {

    private Long holdId;
    private Long eventId;
    private String eventTitle;
    private Long userId;
    private String userEmail;
    private Integer seats;
    private String status;
    private LocalDateTime expiresAt;

    public SeatHoldResponse(SeatHold hold) {

        this.holdId = hold.getId();

        this.eventId = hold.getEvent().getId();
        this.eventTitle = hold.getEvent().getTitle();

        this.userId = hold.getUser().getId();
        this.userEmail = hold.getUser().getEmail();

        this.seats = hold.getSeats();
        this.status = hold.getStatus().name();
        this.expiresAt = hold.getExpiresAt();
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

    public Long getUserId() {
        return userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public Integer getSeats() {
        return seats;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }
}
