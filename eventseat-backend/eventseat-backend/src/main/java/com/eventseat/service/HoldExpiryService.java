
package com.eventseat.service;

import com.eventseat.entity.SeatHold;
import com.eventseat.enums.HoldStatus;
import com.eventseat.repository.SeatHoldRepository;
import com.eventseat.repository.EventRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class HoldExpiryService {

    private final SeatHoldRepository holdRepository;
    private final EventRepository eventRepository;

    public HoldExpiryService(
            SeatHoldRepository holdRepository,
            EventRepository eventRepository) {
        this.holdRepository = holdRepository;
        this.eventRepository = eventRepository;
    }

    @Transactional
    public void expireDueHolds() {

        LocalDateTime now = LocalDateTime.now();

        List<SeatHold> expiredHolds =
            holdRepository.findByStatusAndExpiresAtBefore(
                HoldStatus.ACTIVE, now
            );

        for (SeatHold hold : expiredHolds) {

            int updated = holdRepository.markExpired(
                hold.getId(), now
            );

            if (updated == 1) {
                eventRepository.releaseSeats(
                    hold.getEvent().getId(),
                    hold.getSeats()
                );
            }
        }
    }
}
