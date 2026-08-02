package com.monthlyplanner.repository;

import com.monthlyplanner.domain.Event;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Integer> {
    List<Event> findAllByOrderByPlanDateAscPlanTimeAscIdAsc();
}
