package com.example.demo.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "semester")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Semester {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Nama semester yang deskriptif, misalnya "2025/2026 Ganjil"
     */
    @Column(name = "nama_semester", nullable = false, unique = true)
    private String namaSemester;

    /**
     * Tahun ajaran, misalnya "2025/2026"
     */
    @Column(name = "tahun_ajaran", nullable = false)
    private String tahunAjaran;

    /**
     * Urutan semester dalam tahun ajaran: 1 = Ganjil, 2 = Genap
     */
    @Column(name = "semester_ke", nullable = false)
    private Integer semesterKe;

    /**
     * Status lifecycle semester
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SemesterStatus status;

    @Column(name = "tanggal_mulai")
    private LocalDate tanggalMulai;

    @Column(name = "tanggal_selesai")
    private LocalDate tanggalSelesai;
}
