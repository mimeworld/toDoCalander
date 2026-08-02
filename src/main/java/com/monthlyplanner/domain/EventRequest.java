package com.monthlyplanner.domain;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

public record EventRequest(
        @NotBlank @Pattern(regexp = ".*\\S.*") @Size(max = 50) String name,
        @NotNull @JsonProperty("plan_date") LocalDate planDate,
        @NotNull @JsonProperty("plan_time") LocalTime planTime,
        @NotBlank @Pattern(regexp = ".*\\S.*") @Size(max = 20) @JsonProperty("group_name") String groupName,
        @Size(max = 1000) String description) {
}
