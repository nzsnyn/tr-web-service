package com.example.demo.controller;

import com.example.demo.dto.SemesterDTO;
import com.example.demo.dto.TransisiSemesterDTO;
import com.example.demo.model.Semester;
import com.example.demo.service.SemesterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/semester")
@RequiredArgsConstructor
public class SemesterController {

    private final SemesterService semesterService;

    /**
     * Buat semester baru (hanya boleh jika tidak ada semester yang sedang berjalan)
     * ADMIN only
     */
    @PostMapping
    public ResponseEntity<Semester> createSemester(@Valid @RequestBody SemesterDTO semesterDTO) {
        return new ResponseEntity<>(semesterService.createSemester(semesterDTO), HttpStatus.CREATED);
    }

    /**
     * Ambil semua semester
     */
    @GetMapping
    public ResponseEntity<List<Semester>> getAllSemester() {
        return ResponseEntity.ok(semesterService.getAllSemester());
    }

    /**
     * Ambil semester yang sedang berjalan (PRE_SEMESTER / AKTIF / POST_SEMESTER)
     */
    @GetMapping("/aktif")
    public ResponseEntity<Semester> getSemesterAktif() {
        return ResponseEntity.ok(semesterService.getSemesterAktif());
    }

    /**
     * Detail satu semester by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Semester> getSemesterById(@PathVariable Long id) {
        return ResponseEntity.ok(semesterService.getSemesterById(id));
    }

    /**
     * Transisi status semester: PRE_SEMESTER → AKTIF → POST_SEMESTER → SELESAI
     * Hanya bisa maju, tidak bisa mundur. ADMIN only.
     */
    @PatchMapping("/{id}/transisi")
    public ResponseEntity<Semester> transisiStatus(
            @PathVariable Long id,
            @Valid @RequestBody TransisiSemesterDTO dto) {
        return ResponseEntity.ok(semesterService.transisiStatus(id, dto));
    }

    /**
     * Hapus semester (hanya boleh saat masih PRE_SEMESTER). ADMIN only.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSemester(@PathVariable Long id) {
        semesterService.deleteSemester(id);
        return ResponseEntity.noContent().build();
    }
}
