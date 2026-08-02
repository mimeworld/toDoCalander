package com.monthlyplanner.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "plan_date", nullable = false)
    private LocalDate planDate;

    @Column(name = "plan_time", nullable = false)
    private LocalTime planTime;

    @Column(name = "group_name", nullable = false, length = 20)
    private String groupName;

    @Column(nullable = false, length = 1000)
    private String description = "";

    protected Event() { }

    public Event(String name, LocalDate planDate, LocalTime planTime, String groupName, String description) {
        this.name = name;
        this.planDate = planDate;
        this.planTime = planTime;
        this.groupName = groupName;
        this.description = description;
    }

    public Integer getId() { return id; }
    public String getName() { return name; }
    public LocalDate getPlanDate() { return planDate; }
    public LocalTime getPlanTime() { return planTime; }
    public String getGroupName() { return groupName; }
    public String getDescription() { return description; }

    public void update(String name, LocalDate planDate, LocalTime planTime, String groupName, String description) {
        this.name = name;
        this.planDate = planDate;
        this.planTime = planTime;
        this.groupName = groupName;
        this.description = description;
    }
}
