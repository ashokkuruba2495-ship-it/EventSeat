
package com.eventseat.controller;

import com.eventseat.dto.BookingResponse;
import com.eventseat.dto.ConfirmBookingRequest;
import com.eventseat.entity.Booking;
import com.eventseat.service.BookingService;
import com.eventseat.service.SeatHoldService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingService bookingService;
    private final SeatHoldService seatHoldService;

    public BookingController(
            BookingService bookingService,
            SeatHoldService seatHoldService) {

        this.bookingService = bookingService;
        this.seatHoldService = seatHoldService;
    }

    // CONFIRM BOOKING
    @PostMapping("/confirm/{holdId}")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse confirmBooking(
            @PathVariable Long holdId,
            @Valid @RequestBody ConfirmBookingRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = seatHoldService.getUserIdByEmail(
                userDetails.getUsername()
        );

        Booking booking = bookingService.confirmBooking(
                holdId,
                userId,
                request.getIdempotencyKey()
        );

        return new BookingResponse(booking);
    }

    // CANCEL BOOKING
    @PatchMapping("/{bookingId}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = seatHoldService.getUserIdByEmail(
                userDetails.getUsername()
        );

        Booking booking = bookingService.cancelBooking(
                bookingId,
                userId
        );

        return new BookingResponse(booking);
    }

    // GET MY BOOKINGS
    @GetMapping("/my")
    public List<BookingResponse> getMyBookings(
            @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = seatHoldService.getUserIdByEmail(
                userDetails.getUsername()
        );

        // TEMPORARY DEBUG LOGS
        System.out.println(
                "LOGGED IN EMAIL: " + userDetails.getUsername()
        );

        System.out.println(
                "LOGGED IN USER ID: " + userId
        );

        List<Booking> bookings =
                bookingService.getMyBookings(userId);

        System.out.println(
                "BOOKINGS FOUND: " + bookings.size()
        );

        return bookings.stream()
                .map(BookingResponse::new)
                .toList();
    }
}
