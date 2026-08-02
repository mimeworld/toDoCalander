package com.monthlyplanner.domain;

public class EventNotFoundException extends RuntimeException {
    public EventNotFoundException(Integer id) {
        super("일정을 찾을 수 없습니다: " + id);
    }
}
