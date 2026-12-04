
package com.eventseat.service;

import com.eventseat.entity.Event;
import com.eventseat.entity.SeatHold;
import com.eventseat.entity.User;
import com.eventseat.enums.HoldStatus;
import com.eventseat.repository.EventRepository;
import com.eventseat.repository.SeatHoldRepository;
import com.eventseat.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class SeatHoldService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final SeatHoldRepository seatHoldRepository;

    public SeatHoldService(
            EventRepository eventRepository,
            UserRepository userRepository,
            SeatHoldRepository seatHoldRepository) {

        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.seatHoldRepository = seatHoldRepository;
    }

    // Get user ID using authenticated email
    public Long getUserIdByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return user.getId();
    }

    // Create a temporary seat hold for 2 minutes
    @Transactional
    public SeatHold createHold(
            Long eventId,
            Long userId,
            Integer seats) {

        // Validate seat quantity
        if (seats == null || seats < 1 || seats > 10) {
            throw new IllegalArgumentException(
                    "You can hold between 1 and 10 seats");
        }

        // Check whether event exists
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new RuntimeException("Event not found"));

        // Check whether user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // Atomically reserve seats in the database
        int updatedRows = eventRepository.reserveSeats(
                eventId,
                seats
        );

        if (updatedRows == 0) {
            throw new IllegalStateException(
                    "Not enough seats available");
        }

        // Create temporary hold
        SeatHold hold = new SeatHold();

        hold.setEvent(event);
        hold.setUser(user);
        hold.setSeats(seats);
        hold.setStatus(HoldStatus.ACTIVE);
        hold.setExpiresAt(
                LocalDateTime.now().plusMinutes(2)
        );

        return seatHoldRepository.save(hold);
    }
}
