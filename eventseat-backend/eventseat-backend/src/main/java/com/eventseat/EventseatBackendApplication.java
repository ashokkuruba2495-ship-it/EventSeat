package com.eventseat;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class EventseatBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(EventseatBackendApplication.class, args);
    }
}