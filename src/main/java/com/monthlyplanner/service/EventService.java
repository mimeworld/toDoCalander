package com.monthlyplanner.service;

import com.monthlyplanner.domain.Event;
import com.monthlyplanner.domain.EventNotFoundException;
import com.monthlyplanner.domain.EventRequest;
import com.monthlyplanner.repository.EventRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EventService {
    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    public List<Event> findAll() {
        return eventRepository.findAllByOrderByPlanDateAscPlanTimeAscIdAsc();
    }

    @Transactional
    public Event create(EventRequest request) {
        return eventRepository.save(toEvent(request));
    }

    @Transactional
    public Event update(Integer id, EventRequest request) {
        Event event = findById(id);
        event.update(request.name().trim(), request.planDate(), request.planTime(), request.groupName().trim(), description(request));
        return event;
    }

    @Transactional
    public void delete(Integer id) {
        eventRepository.delete(findById(id));
    }

    private Event findById(Integer id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
    }

    private Event toEvent(EventRequest request) {
        return new Event(request.name().trim(), request.planDate(), request.planTime(), request.groupName().trim(), description(request));
    }

    private String description(EventRequest request) {
        return request.description() == null ? "" : request.description().trim();
    }
}
