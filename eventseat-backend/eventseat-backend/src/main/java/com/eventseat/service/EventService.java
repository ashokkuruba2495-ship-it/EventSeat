
package com.eventseat.service;

import com.eventseat.dto.CreateEventRequest;
import com.eventseat.entity.Event;
import com.eventseat.entity.User;
import com.eventseat.enums.UserRole;
import com.eventseat.repository.EventRepository;
import com.eventseat.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public EventService(
            EventRepository eventRepository,
            UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Event createEvent(CreateEventRequest request, String email) {

        User organizer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (organizer.getRole() != UserRole.ORGANIZER) {
            throw new RuntimeException(
                    "Only organizers can create events");
        }

        Event event = new Event();

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setVenue(request.getVenue());
        event.setEventDate(request.getEventDate());
        event.setCapacity(request.getCapacity());
        event.setAvailableSeats(request.getCapacity());
        event.setOrganizerId(organizer.getId());

        return eventRepository.save(event);
    }

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public Event getEventById(Long eventId) {

        return eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new RuntimeException("Event not found"));
    }
}
