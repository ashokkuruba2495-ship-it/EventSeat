
package com.eventseat.controller;

import com.eventseat.dto.SeatHoldResponse;
import com.eventseat.entity.SeatHold;
import com.eventseat.service.SeatHoldService;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/holds")
@Validated
@CrossOrigin(origins = "*")
public class SeatHoldController {

    private final SeatHoldService seatHoldService;

    public SeatHoldController(SeatHoldService seatHoldService) {
        this.seatHoldService = seatHoldService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SeatHoldResponse createHold(
            @RequestParam Long eventId,
            @RequestParam @Min(1) @Max(10) Integer seats,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = seatHoldService.getUserIdByEmail(
                userDetails.getUsername()
        );

        SeatHold hold = seatHoldService.createHold(
                eventId,
                userId,
                seats
        );

        return new SeatHoldResponse(hold);
    }
}
