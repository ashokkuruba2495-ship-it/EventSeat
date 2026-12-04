
package com.eventseat.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class HoldExpiryScheduler {

    private final HoldExpiryService expiryService;

    public HoldExpiryScheduler(HoldExpiryService expiryService) {
        this.expiryService = expiryService;
    }

    @Scheduled(fixedDelay = 10000)
    public void expireHolds() {
        expiryService.expireDueHolds();
    }
}
