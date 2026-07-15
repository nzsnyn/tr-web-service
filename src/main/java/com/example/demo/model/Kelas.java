package com.example.demo.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalTime;

@Entity
@Table(name = "kelas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Kelas {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nama_kelas", nullable = false)
    private String namaKelas;

    /**
     * Nomor semester (1, 2, 3, ...) — diisi manual atau otomatis dari semesterKe pada entity Semester.
     * Mapped ke kolom DB asli 'semester' untuk backward compatibility.
     */
    @Column(name = "semester", nullable = false)
    private Integer semesterKe;

    @Column(name = "tahun_ajaran", nullable = false)
    private String tahunAjaran;

    @Column(nullable = false)
    private Integer kapasitas;

    // Fitur 4: Jadwal & Ruangan
    @Enumerated(EnumType.STRING)
    @Column
    private Hari hari;

    @Column(name = "jam_mulai")
    private LocalTime jamMulai;

    @Column(name = "jam_selesai")
    private LocalTime jamSelesai;

    @Column
    private String ruangan;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "mata_kuliah_id", nullable = false)
    private MataKuliah mataKuliah;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dosen_id", nullable = false)
    private Dosen dosen;

    // Semester lifecycle — nullable agar data lama tetap valid
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "semester_id")
    private Semester semesterEntity;
}
