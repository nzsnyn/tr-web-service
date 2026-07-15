package com.example.demo.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class SemesterDTO {

    @NotBlank(message = "Nama semester is required (e.g. '2025/2026 Ganjil')")
    private String namaSemester;

    @NotBlank(message = "Tahun ajaran is required (e.g. '2025/2026')")
    private String tahunAjaran;

    @NotNull(message = "Semester ke is required (1 = Ganjil, 2 = Genap)")
    @Min(value = 1, message = "Semester ke must be 1 or 2")
    @Max(value = 2, message = "Semester ke must be 1 or 2")
    private Integer semesterKe;

    private LocalDate tanggalMulai;
    private LocalDate tanggalSelesai;
}
