package com.example.demo.dto;

import com.example.demo.model.SemesterStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TransisiSemesterDTO {

    @NotNull(message = "Target status is required")
    private SemesterStatus status;
}
