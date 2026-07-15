package com.example.demo.dto;

import com.example.demo.model.Hari;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalTime;

@Data
public class KelasDTO {

    @NotBlank(message = "Class name is required")
    private String namaKelas;

    /**
     * Nomor semester (1, 2, 3, ...). Opsional jika semesterId diisi —
     * akan diambil otomatis dari semesterEntity.semesterKe
     */
    @Min(value = 1, message = "Semester ke must be 1 or higher")
    private Integer semesterKe;

    @NotBlank(message = "Academic year (Tahun Ajaran) is required")
    private String tahunAjaran;

    @NotNull(message = "Capacity (Kapasitas) is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    private Integer kapasitas;

    @NotNull(message = "Course ID (Mata Kuliah ID) is required")
    private Long mataKuliahId;

    @NotNull(message = "Lecturer ID (Dosen ID) is required")
    private Long dosenId;

    // Fitur 4: Jadwal & Ruangan (opsional)
    private Hari hari;
    private LocalTime jamMulai;
    private LocalTime jamSelesai;
    private String ruangan;

    // Semester lifecycle — opsional, nullable untuk backward compat
    private Long semesterId;
}
