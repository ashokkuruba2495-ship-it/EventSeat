
package com.eventseat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ConfirmBookingRequest {

    @NotBlank(message = "Idempotency key is required")
    @Size(min = 8, max = 100, message = "Idempotency key must be 8 to 100 characters")
    private String idempotencyKey;

    public ConfirmBookingRequest() {
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public void setIdempotencyKey(String idempotencyKey) {
        this.idempotencyKey = idempotencyKey;
    }
}
